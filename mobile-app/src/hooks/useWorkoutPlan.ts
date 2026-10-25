import { WEEK_CYCLES } from '../data/variations'
import { goalSetting, weekCycleSetting, cycleStartSetting, todayStr } from './workoutSettings'

export function useWorkoutPlan() {
  const goal           = goalSetting.use()
  const weekCycle      = weekCycleSetting.use()
  const cycleStartDate = cycleStartSetting.use()

  function getCurrentWeekIndex() {
    const days = Math.floor((Date.now() - new Date(cycleStartDate).getTime()) / 86400000)
    return Math.min(Math.max(Math.floor(days / 7), 0), weekCycle - 1)
  }

  const weekIndex = getCurrentWeekIndex()
  const cycles    = (WEEK_CYCLES as any)[goal]?.[weekCycle]
  const modifier  = cycles ? (cycles[weekIndex] || cycles[cycles.length - 1]) : null

  return {
    goal,
    weekCycle,
    cycleStartDate,
    weekIndex,
    modifier,
    allWeeks: cycles || [],
    setGoal: goalSetting.set,
    setWeekCycle: weekCycleSetting.set,
    resetCycle: (dateStr?: string) => cycleStartSetting.set(dateStr || todayStr()),
    // Kept for callers that gated on the old async hydration flag. The shared
    // store always reports a usable value, so there is nothing to wait for.
    loaded: true,
  }
}
