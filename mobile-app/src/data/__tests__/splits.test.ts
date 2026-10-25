import { SPLITS, SPLIT_META, SPLIT_DATA, isSplitRestDay, getDayLabel } from '../splits'

const KEY = SPLITS.AESTHETIC

// The data file is plain JS, so these come back as wide literal types that a
// runtime key cannot index. The app code casts the same way.
const META = SPLIT_META as Record<string, any>
const DATA = SPLIT_DATA as Record<string, any>

/** In calendar order, so adjacency can be checked by index. */
const TRAINING_DAYS = ['tuesday', 'wednesday', 'thursday', 'friday', 'saturday']
const REST_DAYS = ['monday', 'sunday']

/**
 * The 18 groups the split must cover, matched against the free-text `muscle`
 * field — there is no muscle enum in the data file to check against.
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
  biceps: /bicep|brachialis/i,
  triceps: /tricep/i,
  forearms: /forearm|grip|wrist/i,
  abs: /abs|core/i,
  obliques: /oblique/i,
  erectors: /erector|lower back|spinal/i,
  glutes: /glute/i,
  quads: /quad/i,
  hamstrings: /hamstring/i,
  calves: /calve|calf|soleus/i,
}

/**
 * Volume landmarks, sets per muscle per week (Renaissance Periodization):
 * MEV ~6-8 begins growth, MAV ~12-18 is the productive band, MRV ~20-25 is the
 * recovery ceiling. Counted inclusively — an exercise listing three muscles
 * counts toward all three — so these are guardrails, not precise dosing.
 */
const MEV = 6
const MRV = 25
/** Side delts are the priority for the wide-shoulder goal. */
const SIDE_DELT_MIN = 12

const days = DATA[KEY]
const gymOnly = (day: string) => (days[day].gym ?? []) as any[]
const allExercises = TRAINING_DAYS.flatMap(gymOnly)

function weeklySets(re: RegExp) {
  return allExercises.filter(e => re.test(e.muscle)).reduce((n, e) => n + e.sets, 0)
}

function daysTraining(re: RegExp) {
  return TRAINING_DAYS.filter(day => gymOnly(day).some(e => re.test(e.muscle)))
}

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

  it('gives every exercise the fields the UI reads', () => {
    for (const ex of allExercises) {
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

  describe('coverage', () => {
    it.each(Object.keys(MUSCLE_GROUPS))('trains %s during the week', group => {
      expect(daysTraining(MUSCLE_GROUPS[group]).length).toBeGreaterThan(0)
    })
  })

  describe('weekly volume stays inside the recoverable band', () => {
    it.each(Object.keys(MUSCLE_GROUPS))('%s sits between MEV and MRV', group => {
      const sets = weeklySets(MUSCLE_GROUPS[group])
      expect(sets).toBeGreaterThanOrEqual(MEV)
      expect(sets).toBeLessThanOrEqual(MRV)
    })
  })

  describe('frequency', () => {
    it.each(Object.keys(MUSCLE_GROUPS))('trains %s at least twice a week', group => {
      // 2x/week beats 1x/week at equated volume; "at least twice" is the default.
      expect(daysTraining(MUSCLE_GROUPS[group]).length).toBeGreaterThanOrEqual(2)
    })

    it('trains side delts at least three times a week', () => {
      // Side delts take little damage and recover fast, so they carry the
      // wide-shoulder goal at a higher frequency than the damaged compounds.
      expect(daysTraining(MUSCLE_GROUPS['side delts']).length).toBeGreaterThanOrEqual(3)
    })

    it('gives side delts priority volume', () => {
      expect(weeklySets(MUSCLE_GROUPS['side delts'])).toBeGreaterThanOrEqual(SIDE_DELT_MIN)
    })
  })

  describe('recovery spacing', () => {
    // The high-damage compounds need 48-72h. Fast-recovering groups (side and
    // rear delts, abs, calves, forearms) are deliberately exempt.
    const HIGH_DAMAGE = ['chest', 'lats', 'quads', 'hamstrings']

    it.each(HIGH_DAMAGE)('never trains %s on back-to-back days', group => {
      const indexes = daysTraining(MUSCLE_GROUPS[group]).map(d => TRAINING_DAYS.indexOf(d))
      const adjacent = indexes.some((v, i) => i > 0 && v - indexes[i - 1] === 1)
      expect(adjacent).toBe(false)
    })
  })

  describe('day labels', () => {
    it('labels each training day from the split, not from Full Body', () => {
      // The day screen hardcoded the Full Body labels, so every split showed
      // "Full Body B - Deadlift + Vertical Pull" above its own exercises.
      for (const day of TRAINING_DAYS) {
        expect(getDayLabel(KEY, day)).toBe(META[KEY].dayLabels[day])
        expect(getDayLabel(KEY, day)).not.toMatch(/full body/i)
      }
    })

    it('still labels Full Body days from the base week', () => {
      expect(getDayLabel(SPLITS.FULL_BODY, 'tuesday')).toMatch(/full body/i)
    })

    it('falls back to the day name for an unknown split', () => {
      expect(getDayLabel('nope', 'tuesday')).toBeTruthy()
    })
  })

  it('uses no loaded side-bend work, which thickens the waist', () => {
    const names = allExercises.map(e => e.name.toLowerCase())
    expect(names.some(n => n.includes('side bend'))).toBe(false)
  })
})
