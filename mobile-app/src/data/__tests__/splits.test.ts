import { SPLITS, SPLIT_META, SPLIT_DATA, isSplitRestDay } from '../splits'

const KEY = SPLITS.AESTHETIC

// The data file is plain JS, so these come back as wide literal types that a
// runtime key cannot index. The app code casts the same way.
const META = SPLIT_META as Record<string, any>
const DATA = SPLIT_DATA as Record<string, any>
const TRAINING_DAYS = ['tuesday', 'wednesday', 'thursday', 'friday', 'saturday']
const REST_DAYS = ['monday', 'sunday']

/**
 * The 18 groups the split is required to cover. Each is matched against the
 * free-text `muscle` field, which is how the rest of the data file labels
 * exercises — there is no muscle enum to check against.
 */
const MUSCLE_GROUPS: Record<string, RegExp> = {
  'upper chest': /upper chest/i,
  chest: /chest/i,
  'front delts': /front delt/i,
  'side delts': /side delt/i,
  'rear delts': /rear delt/i,
  lats: /lat(s|issimus)?\b/i,
  traps: /trap/i,
  'mid back': /rhomboid|mid.?back|upper back/i,
  biceps: /bicep/i,
  triceps: /tricep/i,
  forearms: /forearm|grip|wrist/i,
  abs: /abs|core/i,
  obliques: /oblique/i,
  erectors: /erector|lower back|spinal/i,
  glutes: /glute/i,
  quads: /quad/i,
  hamstrings: /hamstring|ham\b/i,
  calves: /calve|calf/i,
}

const days = DATA[KEY]
const allExercises = Object.values(days).flatMap((d: any) => [...(d.gym ?? []), ...(d.cali ?? [])])
const allMuscleText = allExercises.map((e: any) => e.muscle).join(' | ')

describe('Lean Aesthetic 5-day split', () => {
  it('is registered in SPLITS', () => {
    expect(KEY).toBe('aesthetic_5day')
  })

  it('has metadata with a 5 days/week frequency', () => {
    expect(META[KEY]).toBeDefined()
    expect(META[KEY].frequency).toBe('5 days/week')
  })

  it('labels every day of the week', () => {
    const labels = META[KEY].dayLabels
    for (const day of [...REST_DAYS, ...TRAINING_DAYS]) {
      expect(labels[day]).toBeTruthy()
    }
  })

  it('rests on Monday and Sunday', () => {
    for (const day of REST_DAYS) {
      expect(isSplitRestDay(KEY, day)).toBe(true)
    }
  })

  it('trains Tuesday through Saturday', () => {
    for (const day of TRAINING_DAYS) {
      expect(isSplitRestDay(KEY, day)).toBe(false)
    }
  })

  it.each(Object.keys(MUSCLE_GROUPS))('trains %s somewhere in the week', group => {
    expect(allMuscleText).toMatch(MUSCLE_GROUPS[group])
  })

  it('gives every exercise the fields the UI reads', () => {
    for (const ex of allExercises as any[]) {
      expect(typeof ex.name).toBe('string')
      expect(ex.name.length).toBeGreaterThan(0)
      expect(typeof ex.sets).toBe('number')
      expect(typeof ex.reps).toBe('string')
      expect(typeof ex.rest).toBe('number')
      expect(typeof ex.muscle).toBe('string')
      expect(typeof ex.compulsory).toBe('boolean')
      expect(typeof ex.youtube).toBe('string')
    }
  })

  it('hits side delts on every training day, for the wide-shoulder goal', () => {
    for (const day of TRAINING_DAYS) {
      const text = [...(days[day].gym ?? []), ...(days[day].cali ?? [])]
        .map((e: any) => e.muscle)
        .join(' | ')
      expect(text).toMatch(/side delt/i)
    }
  })

  it('trains legs and back on every training day, so each day is full body', () => {
    for (const day of TRAINING_DAYS) {
      const text = [...(days[day].gym ?? []), ...(days[day].cali ?? [])]
        .map((e: any) => e.muscle)
        .join(' | ')
      expect(text).toMatch(/quad|hamstring|glute|calve|calf/i)
      expect(text).toMatch(/lat(s|issimus)?\b|trap|rhomboid|mid.?back|upper back/i)
    }
  })

  it('uses no loaded side-bend work, which thickens the waist', () => {
    const names = allExercises.map((e: any) => e.name.toLowerCase())
    expect(names.some(n => n.includes('side bend'))).toBe(false)
  })
})
