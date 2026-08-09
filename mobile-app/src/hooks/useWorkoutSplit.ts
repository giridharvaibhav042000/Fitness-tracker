import { useState, useEffect } from 'react'
import AsyncStorage from '@react-native-async-storage/async-storage'
import { SPLITS } from '../data/splits'

export function useWorkoutSplit() {
  const [split, setSplit] = useState<string>(SPLITS.FULL_BODY)

  useEffect(() => {
    AsyncStorage.getItem('workoutSplit').then(v => { if (v) setSplit(v) })
  }, [])

  async function applySplit(newSplit: string) {
    await AsyncStorage.setItem('workoutSplit', newSplit)
    setSplit(newSplit)
  }

  return { split, applySplit }
}
