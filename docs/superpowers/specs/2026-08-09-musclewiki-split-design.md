# MuscleWiki 5-Day Split — Design

## Goal
Add the user's MuscleWiki 5-Day Full Body routine (captured via screenshots from
musclewiki.com/routine-results) as a selectable workout split in the fitness-app
web app, alongside existing splits (PPL, Upper/Lower, Bro Split, Arnold, etc).

## Source data
5 screenshots in `musclewiki-exersice/`, one per training day (Tue-Sat), each
showing exercise name, equipment, sets, rep ranges, and target muscles. Monday
and Sunday are rest days (not in the routine). The MuscleWiki web page itself is
session-based and expires ("This routine will expire when you leave") — there is
no stable URL/API to fetch from, so the screenshots are the source of truth.

Extracted data (30 exercises total, 6 per day):

- **Tuesday**: Barbell Bench Press, Landmine Thruster, Seated Leg Curl, Barbell
  Curl, Machine Seated Calf Raises, Cable Bent Over Bar Pullover
- **Wednesday**: Dumbbell Romanian Deadlift, Barbell Bent Over Row, Dumbbell
  Chest Fly, Barbell Overhead Press, Machine Leg Extension, Machine Standing
  Calf Raises
- **Thursday**: Dumbbell Preacher Curl, Barbell Thruster, Machine Pec Fly,
  Barbell Close Grip Bench Press, Kettlebell Farmers Carry, Calf Raises
  (bodyweight)
- **Friday**: Dumbbell Goblet Squat, Machine Seated Cable Row, Cable Rope
  Pushdown, Dumbbell Incline Chest Flys, Machine Seated Leg Curl, Dumbbell Wrist
  Curl
- **Saturday**: Barbell Squat, Machine Assisted Neutral Chin Up, Dumbbell
  Incline Bench Press, Cable Rope Face Pulls, Machine Seated Hamstring Curl,
  Barbell Calf Raises

Rest/sets/reps come directly from the screenshots. Rest-timer seconds aren't
shown on MuscleWiki, so they're filled in following this codebase's existing
convention (compounds ~90s, isolation/machine ~45-60s, calf/high-rep ~30-45s).

## Data model changes (`fitness-app/src/data/splits.js`)
- Add `SPLITS.MUSCLEWIKI = 'musclewiki_5day'`.
- Add `SPLIT_META.musclewiki_5day`: label "MuscleWiki 5-Day", icon 🏋️, color/bg
  tokens following the existing Tailwind class pattern used by other splits,
  description mentioning it's sourced from MuscleWiki, frequency "5 days/week",
  and `dayLabels` for all 7 days (Monday/Sunday: "Rest Day", Tue-Sat: the routine
  names shown above).
- Add `SPLIT_DATA.musclewiki_5day` with `monday`/`sunday` as empty
  `{ gym: [], cali: [], cardio: {...rest} }` and `tuesday`-`saturday` populated
  with the exercises above under `gym` (this routine has no bodyweight/cali
  variant — `cali: []` for every day, matching how `rest_day`/other gym-only
  days already do it).
- Register it in `Programs.jsx`'s `SPLIT_ORDER` array so it shows as a
  selectable pill.

## Bug fix: generalize rest-day detection (`Programs.jsx`)
Today, "is this a rest day" is hardcoded to `day === 'sunday'` in four places
(exercise lookup early-return, day-list rest styling, day-tab highlighting, and
the empty-state message). This breaks for any split with a non-Sunday rest day
— including the new MuscleWiki split's Monday, and it already silently
mislabels the existing `rest_day` split's Mon-Sat as "not resting" in the UI
even though they have zero exercises.

Fix: add a small helper that treats a day as a rest day when its resolved
`gym` and `cali` arrays are both empty, and use it in place of the `sunday`
string checks. No behavior change for any existing split's actual Sunday rest
day — this only fixes the mislabeling cases described above.

## Out of scope
- No scraping/automation against musclewiki.com — screenshots are the source,
  used once.
- `mobile-app` is untouched — user asked for this in the `fitness-app` web app
  only.
- `WeekPlan.jsx`/`workouts.js` (the fixed default full-body program) are
  unrelated to the split-selector system and untouched.
