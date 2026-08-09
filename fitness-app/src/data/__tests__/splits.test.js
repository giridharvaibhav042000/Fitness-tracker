import { describe, test, expect } from 'vitest'
import { SPLITS, SPLIT_META, SPLIT_DATA, isSplitRestDay } from '../splits'
import { WORKOUT_DATA } from '../workouts'

const MUSCLE_GROUP_KEYWORDS = {
  Chest: ['chest'],
  Shoulders: ['shoulder', 'delt'],
  RearDelts: ['rear delt'],
  Traps: ['trap'],
  Back: ['lat', 'rhomboid', 'upper back', 'mid back', 'back'],
  LowerBack: ['lower back', 'erector', 'posterior chain', 'spinal erector'],
  Biceps: ['bicep', 'brachialis'],
  Triceps: ['tricep'],
  Forearms: ['forearm', 'wrist', 'grip', 'pinch', 'roller'],
  Abs: ['abs', 'core', 'abdominal'],
  Obliques: ['oblique'],
  Adductors: ['adductor', 'inner thigh', 'groin'],
  Glutes: ['glute'],
  Quads: ['quad'],
  Hamstrings: ['hamstring'],
  Calves: ['calf', 'calves'],
}

function coveredGroups(dayData) {
  const covered = new Set()
  for (const day of Object.values(dayData)) {
    for (const ex of [...(day.gym || []), ...(day.cali || [])]) {
      const s = ex.muscle.toLowerCase()
      for (const [group, keys] of Object.entries(MUSCLE_GROUP_KEYWORDS)) {
        if (keys.some(k => s.includes(k))) covered.add(group)
      }
    }
  }
  return covered
}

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

  test('tuesday through saturday each have at least the 6 MuscleWiki-screenshot exercises', () => {
    const data = SPLIT_DATA[SPLITS.MUSCLEWIKI]
    for (const day of ['tuesday', 'wednesday', 'thursday', 'friday', 'saturday']) {
      expect(data[day].gym.length).toBeGreaterThanOrEqual(6)
    }
  })

  test('tuesday starts with Barbell Bench Press and saturday includes Barbell Calf Raises', () => {
    const data = SPLIT_DATA[SPLITS.MUSCLEWIKI]
    expect(data.tuesday.gym[0].name).toBe('Barbell Bench Press')
    expect(data.saturday.gym.some(ex => ex.name === 'Barbell Calf Raises')).toBe(true)
  })

  test('abs, forearms, and adductors gaps from the MuscleWiki fatigue map are filled', () => {
    const data = SPLIT_DATA[SPLITS.MUSCLEWIKI]
    const allNames = ['tuesday','wednesday','thursday','friday','saturday']
      .flatMap(day => data[day].gym.map(ex => ex.name))
    expect(allNames).toContain('Cable Crunch')
    expect(allNames).toContain('Hanging Leg Raises')
    expect(allNames).toContain('Reverse Wrist Curl')
    expect(allNames).toContain('Cable Hip Adduction')
  })

  test('Dumbbell Lateral Raise added for side-delt width on every day that presses shoulders', () => {
    const data = SPLIT_DATA[SPLITS.MUSCLEWIKI]
    for (const day of ['tuesday', 'wednesday', 'thursday', 'saturday']) {
      expect(data[day].gym.some(ex => ex.name === 'Dumbbell Lateral Raise')).toBe(true)
    }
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

describe('weekly muscle group coverage (16 groups)', () => {
  const ALL_GROUPS = Object.keys(MUSCLE_GROUP_KEYWORDS)

  test.each([
    ['full_body', WORKOUT_DATA],
    ['ppl', SPLIT_DATA[SPLITS.PPL]],
    ['upper_lower', SPLIT_DATA[SPLITS.UPPER_LOWER]],
    ['bro_split', SPLIT_DATA[SPLITS.BRO_SPLIT]],
    ['arnold', SPLIT_DATA[SPLITS.ARNOLD]],
    ['musclewiki_5day', SPLIT_DATA[SPLITS.MUSCLEWIKI]],
  ])('%s covers all 16 muscle groups across its week', (_name, dayData) => {
    const covered = coveredGroups(dayData)
    const missing = ALL_GROUPS.filter(g => !covered.has(g))
    expect(missing).toEqual([])
  })
})

describe('aesthetic-physique exercise selection', () => {
  const AESTHETIC_CHECKS = {
    'Upper Chest (incline)': n => /incline.*(bench|press|fly)/i.test(n),
    'Lower Chest (decline/dip)': n => /decline.*(bench|press)|dip/i.test(n),
    'Lat Width (pulldown/pull-up/chin-up)': n => /pulldown|pull-up|pull up|chin up|chin-up/i.test(n),
    'Back Thickness (row)': n => /row/i.test(n),
    'Side Delt (lateral raise)': n => /lateral raise/i.test(n),
    'Rear Delt (face pull/rev fly)': n => /face pull|reverse (dumbbell )?fly|band pull-apart/i.test(n),
    'Bicep Peak (preacher/concentration)': n => /preacher curl|concentration curl/i.test(n),
    'Bicep Brachialis (hammer curl)': n => /hammer curl/i.test(n),
    'Tricep Long Head (overhead ext/skull crusher)': n => /overhead triceps|skull crusher/i.test(n),
    'Tricep Lateral Head (pushdown)': n => /pushdown/i.test(n),
    'Quad Isolation (leg extension)': n => /leg extension/i.test(n),
    'Hamstring (leg curl/RDL)': n => /leg curl|romanian deadlift|rdl/i.test(n),
    'Glute Isolation (hip thrust/bridge)': n => /hip thrust|glute bridge/i.test(n),
    'Calf Gastroc (standing)': n => /standing.*calf|calf raise/i.test(n) && !/seated/i.test(n),
    'Calf Soleus (seated)': n => /seated.*calf/i.test(n),
  }

  function allExerciseNames(dayData) {
    const names = []
    for (const day of Object.values(dayData)) {
      for (const ex of [...(day.gym || []), ...(day.cali || [])]) names.push(ex.name)
    }
    return names
  }

  test.each([
    ['full_body', WORKOUT_DATA],
    ['ppl', SPLIT_DATA[SPLITS.PPL]],
    ['upper_lower', SPLIT_DATA[SPLITS.UPPER_LOWER]],
    ['bro_split', SPLIT_DATA[SPLITS.BRO_SPLIT]],
    ['arnold', SPLIT_DATA[SPLITS.ARNOLD]],
    ['musclewiki_5day', SPLIT_DATA[SPLITS.MUSCLEWIKI]],
  ])('%s covers every aesthetic-physique exercise category', (_name, dayData) => {
    const names = allExerciseNames(dayData)
    const missing = Object.entries(AESTHETIC_CHECKS)
      .filter(([, fn]) => !names.some(fn))
      .map(([k]) => k)
    expect(missing).toEqual([])
  })
})
