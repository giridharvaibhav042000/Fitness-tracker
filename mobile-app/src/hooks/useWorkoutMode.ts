import { modeSetting } from './workoutSettings'

export function useWorkoutMode() {
  const mode = modeSetting.use()
  return { mode, applyMode: modeSetting.set }
}
