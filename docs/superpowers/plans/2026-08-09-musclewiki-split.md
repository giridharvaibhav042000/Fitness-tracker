# MuscleWiki 5-Day Split Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add the user's MuscleWiki 5-Day Full Body routine as a new selectable split in the fitness-app web app, without removing or breaking any existing split, page, or behavior.

**Architecture:** Pure data addition to `fitness-app/src/data/splits.js` (new `SPLITS` key, `SPLIT_META` entry, `SPLIT_DATA` entry) following the exact shape every other split already uses, so `Programs.jsx` and `Workout.jsx` pick it up for free. One small additive fix: rest-day detection is currently hardcoded to `day === 'sunday'` in `Programs.jsx` and `Home.jsx`, which would make the new split's Monday rest day render as a workout day. Replace those checks with a new exported helper, `isSplitRestDay(split, day)`, that derives rest-day status from whether a day's `gym`/`cali` arrays are empty — this doesn't change output for any existing split's Sunday (still empty, still rest) but correctly extends to Monday for the new split.

**Tech Stack:** React (Vite), Vitest for tests, plain JS data modules — no new dependencies.

## Global Constraints
- Do not remove or rename any existing `SPLITS` key, `SPLIT_META` entry, `SPLIT_DATA` entry, exported function, or component prop — this is purely additive (explicit user instruction).
- New split's exercise data (names, sets, rep ranges, muscle groups) must match the 5 MuscleWiki screenshots in `musclewiki-exersice/` exactly — no invented exercises.
- Follow the existing code style in `splits.js` exactly (object literal shape: `name, compulsory, sets, reps, rest, muscle, youtube`).
- `mobile-app/` is out of scope — do not touch it.

---

### Task 1: Add MuscleWiki split data to `splits.js`

**Files:**
- Modify: `fitness-app/src/data/splits.js` (append to `SPLITS`, `SPLIT_META`, `SPLIT_DATA`)
- Test: `fitness-app/src/data/__tests__/splits.test.js` (new file)

**Interfaces:**
- Produces: `SPLITS.MUSCLEWIKI` (string `'musclewiki_5day'`), `SPLIT_META.musclewiki_5day` (object), `SPLIT_DATA.musclewiki_5day` (object keyed `monday`-`sunday`, each `{ gym: [], cali: [], cardio: {...} }`).

- [ ] **Step 1: Write the failing test**

Create `fitness-app/src/data/__tests__/splits.test.js`:

```js
import { describe, test, expect } from 'vitest'
import { SPLITS, SPLIT_META, SPLIT_DATA } from '../splits'

describe('musclewiki_5day split', () => {
  test('SPLITS has a MUSCLEWIKI key pointing at musclewiki_5day', () => {
    expect(SPLITS.MUSCLEWIKI).toBe('musclewiki_5day')
  })

  test('SPLIT_META has a complete entry for musclewiki_5day', () => {
    const meta = SPLIT_META[SPLITS.MUSCLEWIKI]
    expect(meta).toBeDefined()
    expect(meta.label).toBe('MuscleWiki 5-Day')
    expect(meta.dayLabels.monday).toMatch(/rest/i)
    expect(meta.dayLabels.sunday).toMatch(/rest/i)
    expect(meta.dayLabels.tuesday).not.toMatch(/rest/i)
  })

  test('rest days (monday, sunday) have no exercises', () => {
    const data = SPLIT_DATA[SPLITS.MUSCLEWIKI]
    expect(data.monday.gym).toEqual([])
    expect(data.monday.cali).toEqual([])
    expect(data.sunday.gym).toEqual([])
    expect(data.sunday.cali).toEqual([])
  })

  test('tuesday through saturday each have 6 gym exercises', () => {
    const data = SPLIT_DATA[SPLITS.MUSCLEWIKI]
    for (const day of ['tuesday', 'wednesday', 'thursday', 'friday', 'saturday']) {
      expect(data[day].gym.length).toBe(6)
    }
  })

  test('tuesday starts with Barbell Bench Press and saturday ends with Barbell Calf Raises', () => {
    const data = SPLIT_DATA[SPLITS.MUSCLEWIKI]
    expect(data.tuesday.gym[0].name).toBe('Barbell Bench Press')
    expect(data.saturday.gym[5].name).toBe('Barbell Calf Raises')
  })

  test('every exercise has the required shape', () => {
    const data = SPLIT_DATA[SPLITS.MUSCLEWIKI]
    for (const day of ['tuesday', 'wednesday', 'thursday', 'friday', 'saturday']) {
      for (const ex of data[day].gym) {
        expect(typeof ex.name).toBe('string')
        expect(typeof ex.compulsory).toBe('boolean')
        expect(typeof ex.sets).toBe('number')
        expect(typeof ex.reps).toBe('string')
        expect(typeof ex.rest).toBe('number')
        expect(typeof ex.muscle).toBe('string')
      }
    }
  })
})
```

- [ ] **Step 2: Run test to verify it fails**

Run: `cd fitness-app && npx vitest run src/data/__tests__/splits.test.js`
Expected: FAIL — `SPLITS.MUSCLEWIKI` is `undefined`.

- [ ] **Step 3: Add `SPLITS.MUSCLEWIKI` and `SPLIT_META.musclewiki_5day`**

In `fitness-app/src/data/splits.js`, inside the `export const SPLITS = { ... }` block, add a new line (do not remove any existing line):

```js
  MUSCLEWIKI:  'musclewiki_5day',
```

Then, inside `export const SPLIT_META = { ... }`, add a new entry (after the `yoga` entry, before the closing `}`):

```js
  musclewiki_5day: {
    label: 'MuscleWiki 5-Day',
    icon: '🏋️',
    color: 'text-gym',
    activeBg: 'bg-gym text-black border-gym',
    cardBg: 'bg-gym/10 border-gym/30',
    description: 'Full body routine imported from MuscleWiki\'s routine builder. 5 training days covering all 15 major muscle groups with barbell, dumbbell, machine, cable, and kettlebell work. Monday and Sunday are rest days.',
    frequency: '5 days/week',
    dayLabels: {
      monday:    'Rest Day',
      tuesday:   'Bench, Legs & Curls',
      wednesday: 'Deadlift, Row & Press',
      thursday:  'Curls, Thruster & Press',
      friday:    'Squat, Row & Pulldown',
      saturday:  'Squat, Chin Up & Press',
      sunday:    'Rest Day',
    },
  },
```

- [ ] **Step 4: Add `SPLIT_DATA.musclewiki_5day`**

Inside `export const SPLIT_DATA = { ... }`, add a new entry after the `yoga` entry (before the closing `}` of `SPLIT_DATA`):

```js
  // ── MuscleWiki 5-Day Full Body (imported from musclewiki.com/routine-results) ─
  musclewiki_5day: {
    monday: { gym: [], cali: [], cardio: { type: 'Rest Day', duration: '20-30 min', details: 'Light walk only', youtube: '' } },
    tuesday: {
      gym: [
        { name: 'Barbell Bench Press',        compulsory: true,  sets: 2, reps: '3-5',   rest: 90, muscle: 'Chest, Shoulders', youtube: '' },
        { name: 'Landmine Thruster',          compulsory: true,  sets: 3, reps: '3-5',   rest: 60, muscle: 'Shoulders, Core, Quads', youtube: '' },
        { name: 'Seated Leg Curl',            compulsory: true,  sets: 3, reps: '8-12',  rest: 60, muscle: 'Hamstrings', youtube: '' },
        { name: 'Barbell Curl',               compulsory: false, sets: 2, reps: '8-12',  rest: 45, muscle: 'Biceps', youtube: '' },
        { name: 'Machine Seated Calf Raises', compulsory: false, sets: 5, reps: '12-15', rest: 30, muscle: 'Calves', youtube: '' },
        { name: 'Cable Bent Over Bar Pullover',compulsory: false, sets: 3, reps: '6-10', rest: 45, muscle: 'Lats, Chest', youtube: '' },
      ],
      cali: [],
      cardio: { type: 'MuscleWiki Routine', duration: '', details: '', youtube: '' },
    },
    wednesday: {
      gym: [
        { name: 'Dumbbell Romanian Deadlift', compulsory: true,  sets: 3, reps: '3-5',   rest: 90, muscle: 'Hamstrings, Glutes, Back', youtube: '' },
        { name: 'Barbell Bent Over Row',      compulsory: true,  sets: 3, reps: '4-8',   rest: 90, muscle: 'Back, Biceps', youtube: '' },
        { name: 'Dumbbell Chest Fly',         compulsory: true,  sets: 2, reps: '3-5',   rest: 60, muscle: 'Chest', youtube: '' },
        { name: 'Barbell Overhead Press',     compulsory: false, sets: 2, reps: '4-6',   rest: 90, muscle: 'Shoulders, Triceps', youtube: '' },
        { name: 'Machine Leg Extension',      compulsory: false, sets: 3, reps: '8-12',  rest: 45, muscle: 'Quads', youtube: '' },
        { name: 'Machine Standing Calf Raises',compulsory: false, sets: 5, reps: '12-15', rest: 30, muscle: 'Calves', youtube: '' },
      ],
      cali: [],
      cardio: { type: 'MuscleWiki Routine', duration: '', details: '', youtube: '' },
    },
    thursday: {
      gym: [
        { name: 'Dumbbell Preacher Curl',     compulsory: true,  sets: 2, reps: '8-12',  rest: 45, muscle: 'Biceps', youtube: '' },
        { name: 'Barbell Thruster',           compulsory: true,  sets: 3, reps: '3-5',   rest: 60, muscle: 'Quads, Glutes, Shoulders', youtube: '' },
        { name: 'Machine Pec Fly',            compulsory: true,  sets: 2, reps: '8-12',  rest: 45, muscle: 'Chest', youtube: '' },
        { name: 'Barbell Close Grip Bench Press',compulsory: false, sets: 2, reps: '4-8', rest: 90, muscle: 'Triceps, Chest', youtube: '' },
        { name: 'Kettlebell Farmers Carry',   compulsory: false, sets: 3, reps: '6-10',  rest: 60, muscle: 'Forearms, Traps, Core', youtube: '' },
        { name: 'Calf Raises',                compulsory: false, sets: 5, reps: '12-15', rest: 30, muscle: 'Calves', youtube: '' },
      ],
      cali: [],
      cardio: { type: 'MuscleWiki Routine', duration: '', details: '', youtube: '' },
    },
    friday: {
      gym: [
        { name: 'Dumbbell Goblet Squat',      compulsory: true,  sets: 3, reps: '3-5',   rest: 90, muscle: 'Quads, Glutes', youtube: '' },
        { name: 'Machine Seated Cable Row',   compulsory: true,  sets: 3, reps: '4-8',   rest: 75, muscle: 'Back, Biceps', youtube: '' },
        { name: 'Cable Rope Pushdown',        compulsory: true,  sets: 2, reps: '8-12',  rest: 45, muscle: 'Triceps', youtube: '' },
        { name: 'Dumbbell Incline Chest Flys',compulsory: false, sets: 2, reps: '8-12',  rest: 45, muscle: 'Upper Chest', youtube: '' },
        { name: 'Machine Seated Leg Curl',    compulsory: false, sets: 3, reps: '8-12',  rest: 60, muscle: 'Hamstrings', youtube: '' },
        { name: 'Dumbbell Wrist Curl',        compulsory: false, sets: 3, reps: '12-15', rest: 30, muscle: 'Forearms', youtube: '' },
      ],
      cali: [],
      cardio: { type: 'MuscleWiki Routine', duration: '', details: '', youtube: '' },
    },
    saturday: {
      gym: [
        { name: 'Barbell Squat',              compulsory: true,  sets: 3, reps: '3-5',   rest: 90, muscle: 'Quads, Glutes', youtube: '' },
        { name: 'Machine Assisted Neutral Chin Up',compulsory: true, sets: 3, reps: '4-8', rest: 75, muscle: 'Back, Biceps', youtube: '' },
        { name: 'Dumbbell Incline Bench Press',compulsory: true,  sets: 2, reps: '3-5',   rest: 90, muscle: 'Upper Chest, Shoulders', youtube: '' },
        { name: 'Cable Rope Face Pulls',      compulsory: false, sets: 4, reps: '8-12',  rest: 45, muscle: 'Rear Delts, Upper Back', youtube: '' },
        { name: 'Machine Seated Hamstring Curl',compulsory: false, sets: 3, reps: '8-12', rest: 60, muscle: 'Hamstrings', youtube: '' },
        { name: 'Barbell Calf Raises',        compulsory: false, sets: 5, reps: '12-15', rest: 30, muscle: 'Calves', youtube: '' },
      ],
      cali: [],
      cardio: { type: 'MuscleWiki Routine', duration: '', details: '', youtube: '' },
    },
    sunday: { gym: [], cali: [], cardio: { type: 'Rest Day', duration: '20-30 min', details: 'Light walk only', youtube: '' } },
  },
```

- [ ] **Step 5: Run test to verify it passes**

Run: `cd fitness-app && npx vitest run src/data/__tests__/splits.test.js`
Expected: PASS (6 tests)

- [ ] **Step 6: Commit**

```bash
git add fitness-app/src/data/splits.js fitness-app/src/data/__tests__/splits.test.js
git commit -m "feat(fitness-app): add MuscleWiki 5-day split data"
```

---

### Task 2: Add `isSplitRestDay` helper to `splits.js`

**Files:**
- Modify: `fitness-app/src/data/splits.js` (add exported function; needs `WORKOUT_DATA` from `./workouts` for the full-body case)
- Test: `fitness-app/src/data/__tests__/splits.test.js` (append tests)

**Interfaces:**
- Consumes: `SPLITS.FULL_BODY` (from Task 1's untouched constant), `WORKOUT_DATA` (export from `fitness-app/src/data/workouts.js`, object keyed by day name).
- Produces: `isSplitRestDay(split: string, day: string): boolean` — `true` when the given day has zero gym and zero cali exercises for the given split (or for `WORKOUT_DATA` when `split === SPLITS.FULL_BODY`).

- [ ] **Step 1: Write the failing test**

Append to `fitness-app/src/data/__tests__/splits.test.js`:

```js
import { isSplitRestDay } from '../splits'

describe('isSplitRestDay', () => {
  test('musclewiki_5day: monday and sunday are rest, tuesday is not', () => {
    expect(isSplitRestDay(SPLITS.MUSCLEWIKI, 'monday')).toBe(true)
    expect(isSplitRestDay(SPLITS.MUSCLEWIKI, 'sunday')).toBe(true)
    expect(isSplitRestDay(SPLITS.MUSCLEWIKI, 'tuesday')).toBe(false)
  })

  test('full_body (WORKOUT_DATA): sunday is rest, monday is not', () => {
    expect(isSplitRestDay(SPLITS.FULL_BODY, 'sunday')).toBe(true)
    expect(isSplitRestDay(SPLITS.FULL_BODY, 'monday')).toBe(false)
  })

  test('rest_day split: every day is rest', () => {
    for (const day of ['monday','tuesday','wednesday','thursday','friday','saturday','sunday']) {
      expect(isSplitRestDay(SPLITS.REST_DAY, day)).toBe(true)
    }
  })

  test('ppl split: sunday is rest, monday is not', () => {
    expect(isSplitRestDay(SPLITS.PPL, 'sunday')).toBe(true)
    expect(isSplitRestDay(SPLITS.PPL, 'monday')).toBe(false)
  })
})
```

- [ ] **Step 2: Run test to verify it fails**

Run: `cd fitness-app && npx vitest run src/data/__tests__/splits.test.js`
Expected: FAIL — `isSplitRestDay` is not exported.

- [ ] **Step 3: Implement `isSplitRestDay`**

At the top of `fitness-app/src/data/splits.js`, add the import (this file currently has no imports, add as the first line):

```js
import { WORKOUT_DATA } from './workouts'
```

At the bottom of `fitness-app/src/data/splits.js`, after the `SPLIT_DATA` closing `}`, add:

```js

export function isSplitRestDay(split, day) {
  const dayData = (!split || split === SPLITS.FULL_BODY)
    ? (WORKOUT_DATA[day] || {})
    : (SPLIT_DATA[split]?.[day] || {})
  return (dayData.gym || []).length === 0 && (dayData.cali || []).length === 0
}
```

- [ ] **Step 4: Run test to verify it passes**

Run: `cd fitness-app && npx vitest run src/data/__tests__/splits.test.js`
Expected: PASS (10 tests total)

- [ ] **Step 5: Run the full test suite to check nothing broke**

Run: `cd fitness-app && npx vitest run`
Expected: PASS — no existing test touches `splits.js` imports in a way that would break from the new top-of-file import (verify no circular import error between `splits.js` and `workouts.js`; `workouts.js` does not import from `splits.js`, so this is safe).

- [ ] **Step 6: Commit**

```bash
git add fitness-app/src/data/splits.js fitness-app/src/data/__tests__/splits.test.js
git commit -m "feat(fitness-app): add split-aware rest day helper"
```

---

### Task 3: Wire the new split and helper into the UI

**Files:**
- Modify: `fitness-app/src/pages/Programs.jsx`
- Modify: `fitness-app/src/pages/Home.jsx`

**Interfaces:**
- Consumes: `SPLITS.MUSCLEWIKI` and `isSplitRestDay(split, day)` from Task 1/2 (`fitness-app/src/data/splits.js`).

- [ ] **Step 1: Register the new split as a selectable pill in `Programs.jsx`**

In `fitness-app/src/pages/Programs.jsx`, find this line (around line 130):

```js
const SPLIT_ORDER = [SPLITS.FULL_BODY, SPLITS.PPL, SPLITS.UPPER_LOWER, SPLITS.BRO_SPLIT, SPLITS.ARNOLD, SPLITS.RECOVERY, SPLITS.CARDIO, SPLITS.YOGA, SPLITS.REST_DAY]
```

Replace it with (adds `SPLITS.MUSCLEWIKI` right after `SPLITS.FULL_BODY`, everything else unchanged):

```js
const SPLIT_ORDER = [SPLITS.FULL_BODY, SPLITS.MUSCLEWIKI, SPLITS.PPL, SPLITS.UPPER_LOWER, SPLITS.BRO_SPLIT, SPLITS.ARNOLD, SPLITS.RECOVERY, SPLITS.CARDIO, SPLITS.YOGA, SPLITS.REST_DAY]
```

- [ ] **Step 2: Import `isSplitRestDay` in `Programs.jsx`**

Find the import line (line 5):

```js
import { SPLITS, SPLIT_META, SPLIT_DATA } from '../data/splits'
```

Replace with:

```js
import { SPLITS, SPLIT_META, SPLIT_DATA, isSplitRestDay } from '../data/splits'
```

- [ ] **Step 3: Replace the 4 hardcoded `sunday` rest-day checks in `Programs.jsx`**

First, in the `getExercisesForDay` function, find:

```js
  if (day === 'sunday') return []
```

Delete this line entirely — it's now redundant. The next line already does `SPLIT_DATA[split]?.[day] || {}` / `WORKOUT_DATA[day] || {}`, both of which resolve to empty `gym`/`cali` arrays for any real rest day (this was already true for every existing split's Sunday, and is now also true for `musclewiki_5day`'s Monday), so the function returns `[]` naturally without a special case.

Second, find (around line 227):

```js
            const isRest = d === 'sunday'
```

Replace with:

```js
            const isRest = isSplitRestDay(selSplit, d)
```

Third, find (around line 374):

```js
              selDay === d.key
                ? d.key === 'sunday'
                  ? 'bg-muted text-white border-muted'
                  : `${splitMeta.activeBg}`
                : 'bg-card text-muted border-line'
```

Replace with:

```js
              selDay === d.key
                ? (d.key !== 'all' && isSplitRestDay(selSplit, d.key))
                  ? 'bg-muted text-white border-muted'
                  : `${splitMeta.activeBg}`
                : 'bg-card text-muted border-line'
```

Fourth, find (around line 403):

```js
      {(selDay === 'sunday' || selSplit === SPLITS.REST_DAY) ? (
        <div className="bg-card border border-line rounded-xl p-6 text-center">
          <p className="text-2xl mb-2">😴</p>
          <p className="text-white font-semibold text-sm">
            {selSplit === SPLITS.REST_DAY ? 'Full Rest — No Training' : 'Sunday — Rest Day'}
          </p>
          <p className="text-muted text-xs mt-1">
            {selSplit === SPLITS.REST_DAY
              ? 'Light walk 20-30 min. Sleep, eat well, recover.'
              : 'No exercises scheduled. Light walk or stretching only.'}
          </p>
        </div>
      ) : (
```

Replace with:

```js
      {(selDay !== 'all' && isSplitRestDay(selSplit, selDay)) ? (
        <div className="bg-card border border-line rounded-xl p-6 text-center">
          <p className="text-2xl mb-2">😴</p>
          <p className="text-white font-semibold text-sm">
            {selSplit === SPLITS.REST_DAY ? 'Full Rest — No Training' : `${splitMeta.dayLabels[selDay]}`}
          </p>
          <p className="text-muted text-xs mt-1">
            {selSplit === SPLITS.REST_DAY
              ? 'Light walk 20-30 min. Sleep, eat well, recover.'
              : 'No exercises scheduled. Light walk or stretching only.'}
          </p>
        </div>
      ) : (
```

- [ ] **Step 4: Fix the same hardcoded-Sunday bug in `Home.jsx`**

In `fitness-app/src/pages/Home.jsx`, find the import line (line 5-6):

```js
import { getTodayKey, WORKOUT_DATA, DAY_LABELS, isRestDay } from '../data/workouts'
import { SPLITS, SPLIT_META, SPLIT_DATA } from '../data/splits'
```

Replace with:

```js
import { getTodayKey, WORKOUT_DATA, DAY_LABELS } from '../data/workouts'
import { SPLITS, SPLIT_META, SPLIT_DATA, isSplitRestDay } from '../data/splits'
```

(`isRestDay` is no longer imported here since it only ever checked Sunday; `workouts.js` keeps exporting it unchanged for any other consumer.)

Then find (line 77, was `{isRestDay(todayKey) ? (`):

```js
      {isRestDay(todayKey) ? (
```

Replace with:

```js
      {isSplitRestDay(split, todayKey) ? (
```

- [ ] **Step 5: Manually verify in the dev server**

Run: `cd fitness-app && npm run dev`

In the browser:
1. Go to Programs tab. Confirm a new "🏋️ MuscleWiki 5-Day" pill appears between "Full Body" and "Push · Pull · Legs".
2. Select it. Confirm the day list shows Monday and Sunday in muted/italic ("Rest Day") and Tue-Sat with the routine names.
3. Click the "Mon" day tab. Confirm the rest-day card appears ("Rest Day" message), not an exercise list.
4. Click "Tue" through "Sat". Confirm each shows 6 exercises matching the screenshots in `musclewiki-exersice/` (names, sets, reps).
5. Click "Apply Plan & Reset Cycle". Go to Home tab. If today happens to be Monday, confirm the Home dashboard also shows the rest-day card (not workout links) — this is the Home.jsx fix; if today isn't Monday, temporarily change your system clock or just confirm Home still correctly shows a workout link for the actual current day.
6. Switch back to a different split (e.g. "Push · Pull · Legs") and confirm nothing regressed — Sunday still shows as rest, all other days unchanged from before this change.

- [ ] **Step 6: Run the full test suite one more time**

Run: `cd fitness-app && npx vitest run`
Expected: PASS — all existing tests plus the new `splits.test.js` tests.

- [ ] **Step 7: Commit**

```bash
git add fitness-app/src/pages/Programs.jsx fitness-app/src/pages/Home.jsx
git commit -m "feat(fitness-app): wire MuscleWiki split into Programs and Home tabs"
```
