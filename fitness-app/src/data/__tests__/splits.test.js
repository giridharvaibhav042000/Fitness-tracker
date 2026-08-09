import { describe, test, expect } from 'vitest'
import { SPLITS, SPLIT_META, SPLIT_DATA, isSplitRestDay } from '../splits'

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
