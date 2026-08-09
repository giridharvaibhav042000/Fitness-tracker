# Trainer Review: Exercise Selection for Aesthetic Physique

Reviewed as a coach would review a client's program: not "is every muscle
touched at all" (already verified — all 6 splits hit all 16 tracked muscle
groups), but "does the exercise selection actually build a symmetrical,
detailed, photo-ready physique." Aesthetic training cares about things pure
strength programming doesn't: isolation work for muscle *shape* (quad sweep,
glute shelf, calf diamond), hitting both heads of a muscle (upper/lower chest,
long/lateral tricep head, gastroc/soleus calf), not just "chest" as one blob.

**Scope note:** No browser/Playwright tool was available this session, so this
is a data-level review of `fitness-app/src/data/splits.js` and `workouts.js`
(the exercise lists that drive every screen) plus a re-check of the
`Programs.jsx`/`Workout.jsx`/`Home.jsx` rendering logic already fixed in
earlier passes. I did not click through the running UI. If you want a real
visual pass later, that needs a browser-automation tool connected to this
session (Playwright MCP or similar) — flagging so it's not silently skipped.

## Method

Audited every split (`full_body`, `ppl`, `upper_lower`, `bro_split`, `arnold`,
`musclewiki_5day`) against a checklist of physique-specific exercise
categories, on top of the muscle-group coverage already fixed in prior
sessions. A category counts as "covered" if any exercise name in the split's
whole week matches it.

## Findings

### 1. No leg extension (quad isolation) in any strength split — Moderate

`full_body`, `ppl`, `upper_lower`, `bro_split`, `arnold` all train quads only
through compound lifts (squat, leg press, lunge, hack squat). Compounds build
mass but don't carve the quad "sweep" (vastus lateralis) that reads visually
as leg definition. `musclewiki_5day` already has Machine Leg Extension — the
other 5 don't have anything comparable.

**Fix:** add Machine Leg Extension to each split's leg day.

### 2. No dedicated glute isolation anywhere — Moderate

Zero splits (including `musclewiki_5day`) have a hip thrust or glute bridge
as a real training exercise (the `recovery` split has a bodyweight "Glute
Bridge" but that's mobility work, not loaded training). Glutes get trained
only as a secondary mover in squats/deadlifts/lunges. For an aesthetic
"glute shelf" look, direct hip thrust work matters — it's the #1
glute-activation exercise in the physique/bodybuilding literature, and
compounds alone undertrain it relative to quads/hamstrings on the same lift.

**Fix:** add Barbell Hip Thrust to each split's leg day.

### 3. Calves trained one way only (gastrocnemius, not soleus) — Moderate

Every split except `musclewiki_5day` only has *standing* calf raises
(straight-leg, hits gastrocnemius). None have a *seated* calf raise
(bent-knee, hits soleus). Full calf development — the "diamond" shape —
needs both. `musclewiki_5day` already has one seated variant (Tuesday).

**Fix:** add a seated calf raise to each of the other 5 splits.

### 4. `musclewiki_5day` and `ppl` are missing lower-chest work — Minor

Both have incline pressing (upper chest) but nothing for the lower chest line
(decline press or dip). Not critical — flat + incline still builds chest
mass — but for a defined "chest shelf" look, decline/dip fills a real gap.
The other 4 splits already have this covered somewhere in their week.

**Fix:** add a dip variation to one day in each of these two splits.

### 5. `musclewiki_5day` — missing brachialis and long-head-tricep isolation — Minor

The split has bicep work (preacher curl) but no hammer curl (brachialis —
the muscle that pushes the bicep peak up and out, visually widens the arm
from the side). It also has tricep work (close-grip bench, cable pushdown —
lateral head) but nothing that stretches the long head (overhead extension
or skull crushers), which is the head that gives the horseshoe look.

**Fix:** add Hammer Curl and Overhead Triceps Extension to `musclewiki_5day`.

### 6. `upper_lower` — no bicep peak work — Minor

Has hammer curl (Thursday) but no preacher/concentration curl anywhere in
the week. Minor since hammer curl still trains biceps, but peak-specific
work is absent.

**Fix:** add Preacher Curl to `upper_lower`'s Thursday (Upper B) day.

## Not flagged (already fine, checked and ruled out)

- Side delt / shoulder width: already fixed in prior session across all 6
  splits (Lateral Raise present everywhere it's needed).
- 16-group muscle coverage (traps, adductors, obliques, lower back, forearms,
  abs): already fixed in prior sessions, verified via automated test
  (`splits.test.js`, "weekly muscle group coverage" suite).
- Rest-day / UI logic bugs (hardcoded Sunday assumption): already fixed.
- Back width vs thickness: all splits have both pulldown/pull-up (width) and
  rows (thickness) somewhere in the week.

## Fix plan

All additions below are `compulsory: false` accessories appended to an
existing day — nothing removed, reordered, or made mandatory. Each split's
day count grows by 2-3 exercises max.

| Split | Add | Where |
|---|---|---|
| full_body | Leg Extension, Hip Thrust, Seated Calf Raise | leg-heavy days |
| ppl | Leg Extension, Hip Thrust, Seated Calf Raise, Dips | leg day(s) / push day |
| upper_lower | Leg Extension, Hip Thrust, Seated Calf Raise, Preacher Curl | lower day(s) / upper B |
| bro_split | Leg Extension, Hip Thrust, Seated Calf Raise | legs day |
| arnold | Leg Extension, Hip Thrust, Seated Calf Raise | legs day(s) |
| musclewiki_5day | Hip Thrust, Hammer Curl, Overhead Triceps Extension, Dips | existing leg/arm/chest days |
