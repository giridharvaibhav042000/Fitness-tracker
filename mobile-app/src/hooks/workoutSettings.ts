import { createPersistentSetting } from './persistentSetting'
import { SPLITS } from '../data/splits'
import { WORKOUT_MODES } from '../data/programs'
import { GOALS } from '../data/variations'

function todayStr() {
  const d = new Date()
  return [d.getFullYear(), String(d.getMonth() + 1).padStart(2, '0'), String(d.getDate()).padStart(2, '0')].join('-')
}

/**
 * The shared workout settings. Exported as stores rather than hidden inside the
 * hooks so tests can reset them between cases; screens go through the hooks.
 */
export const splitSetting     = createPersistentSetting<string>('workoutSplit', SPLITS.FULL_BODY)
export const modeSetting      = createPersistentSetting<string>('workoutMode', WORKOUT_MODES.GYM_CALI)
export const goalSetting      = createPersistentSetting<string>('workoutGoal', GOALS.STRENGTH)
export const weekCycleSetting = createPersistentSetting<number>('weekCycle', 4, raw => parseInt(raw, 10))
export const cycleStartSetting = createPersistentSetting<string>('cycleStartDate', todayStr())

export const WORKOUT_SETTINGS = [
  splitSetting, modeSetting, goalSetting, weekCycleSetting, cycleStartSetting,
]

export { todayStr }
