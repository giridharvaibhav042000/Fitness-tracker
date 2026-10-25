import { splitSetting } from './workoutSettings'

export function useWorkoutSplit() {
  const split = splitSetting.use()
  return { split, applySplit: splitSetting.set }
}
