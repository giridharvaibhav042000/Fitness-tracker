import { useState, useEffect, useCallback } from 'react'
import { View, Text, Modal, ActivityIndicator } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { useLocalSearchParams, router } from 'expo-router'
import * as Haptics from 'expo-haptics'
import { useWorkout } from '../../../src/hooks/useWorkout'
import { useProgress } from '../../../src/hooks/useProgress'
import { useWorkoutMode } from '../../../src/hooks/useWorkoutMode'
import { useWorkoutSplit } from '../../../src/hooks/useWorkoutSplit'
import ExerciseCard from '../../../src/components/ExerciseCard'
import SetLogger from '../../../src/components/SetLogger'
import RestTimer from '../../../src/components/RestTimer'
import Screen from '../../../src/components/ui/Screen'
import Sheet from '../../../src/components/ui/Sheet'
import EmptyState from '../../../src/components/ui/EmptyState'
import BackLink from '../../../src/components/ui/BackLink'
import Button from '../../../src/components/ui/Button'
import Reveal from '../../../src/components/ui/Reveal'
import { WORKOUT_DATA } from '../../../src/data/workouts'
import { SPLITS, SPLIT_DATA, isSplitRestDay, getDayLabel } from '../../../src/data/splits'
import { SPACING, TYPE, BRAND, SURFACES, BORDER, ELEVATION } from '../../../src/theme/tokens'

const SPLIT_DATA_ANY = SPLIT_DATA as Record<string, any>

type SetLoggerState = {
  exercise: any
  setNumber: number
  defaultWeight: number
  defaultReps: number
} | null

export default function DayScreen() {
  const { day } = useLocalSearchParams<{ day: string }>()
  const { mode } = useWorkoutMode()
  const { split } = useWorkoutSplit()
  const { session, logs, recordSet, editSet, getLastSet } = useWorkout(day, 'gym')
  const { newPR, checkAndSavePR } = useProgress()

  const [lastSets, setLastSets]             = useState<Record<string, any>>({})
  const [setLoggerState, setSetLoggerState] = useState<SetLoggerState>(null)
  const [restSeconds, setRestSeconds]       = useState<number | null>(null)
  const [showRest, setShowRest]             = useState(false)

  // Determine which exercises to show based on mode + active split
  const dayData = split === SPLITS.FULL_BODY
    ? WORKOUT_DATA[day as keyof typeof WORKOUT_DATA]
    : SPLIT_DATA_ANY[split]?.[day as string]
  const isRest  = !dayData || isSplitRestDay(split, day)

  const gymExercises  = dayData?.gym  ?? []
  const caliExercises = dayData?.cali ?? []

  let exercises: any[] = []
  if (mode === 'gym+cali') exercises = [...gymExercises, ...caliExercises]
  else if (mode === 'gym')  exercises = gymExercises
  else if (mode === 'cali') exercises = caliExercises
  else exercises = gymExercises // hiit/warmup fallback

  // Load last sets for all exercises
  useEffect(() => {
    if (!session || exercises.length === 0) return
    Promise.all(
      exercises.map(async ex => {
        const last = await getLastSet(ex.name)
        return [ex.name, last] as const
      })
    ).then(entries => {
      setLastSets(Object.fromEntries(entries))
    })
  }, [session, day, mode, split])

  const handleLogSet = useCallback((exercise: any, setNumber: number, weight: number, reps: number) => {
    setSetLoggerState({ exercise, setNumber, defaultWeight: weight, defaultReps: reps })
  }, [])

  const handleSaveSet = useCallback(async (weight: number, reps: number) => {
    if (!setLoggerState) return
    const { exercise, setNumber } = setLoggerState
    setSetLoggerState(null)

    const log = await recordSet(exercise, setNumber, weight, reps)
    if (log) {
      await checkAndSavePR({ exercise_name: exercise.name, weight, reps })
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium)
      setRestSeconds(exercise.rest ?? 60)
      setShowRest(true)
    }
  }, [setLoggerState, recordSet, checkAndSavePR])

  // Was hardcoded to the Full Body labels, so every split showed Full Body
  // day names over its own exercises.
  const dayLabel = getDayLabel(split, day)

  if (isRest) {
    return (
      <Screen testID="rest-day" scroll={false}>
        <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
          <EmptyState icon="🌙" message="Rest day — recovery & light activity" />
          <Button label="Back" variant="secondary" onPress={() => router.back()} />
        </View>
      </Screen>
    )
  }

  const started = new Set(logs.map(l => l.exercise_name)).size

  return (
    <SafeAreaView className="flex-1 bg-bg" testID="workout-day">
      {newPR ? (
        <View
          accessibilityRole="alert"
          style={{
            position: 'absolute',
            top: SPACING.xl * 2,
            left: SPACING.lg,
            right: SPACING.lg,
            zIndex: 50,
            backgroundColor: BRAND.accent,
            borderRadius: 12,
            padding: SPACING.md,
            alignItems: 'center',
          }}
        >
          <Text className="font-display text-base" style={{ color: SURFACES.bg }}>🏆 New PR: {newPR}!</Text>
        </View>
      ) : null}

      <Screen testID="workout-day-body">
        <BackLink />
        <Reveal>
          <Text className="text-text font-display capitalize" style={{ fontSize: TYPE.displayMd }}>{day}</Text>
          <Text className="text-soft font-body text-xs">{dayLabel}</Text>
          <Text className="text-muted font-body text-xs" style={{ marginBottom: SPACING.lg }}>
            {started} of {exercises.length} exercises started
          </Text>
        </Reveal>

        {!session ? (
          <ActivityIndicator color={BRAND.primary} style={{ marginVertical: SPACING.xl * 1.5 }} />
        ) : null}

        {exercises.map((exercise, i) => (
          <Reveal key={exercise.name} index={i} style={{ marginBottom: SPACING.md }}>
            <ExerciseCard
              exercise={exercise}
              logs={logs}
              lastSet={lastSets[exercise.name] ?? null}
              onLogSet={(setNumber, weight, reps) => handleLogSet(exercise, setNumber, weight, reps)}
              onEditSet={editSet}
            />
          </Reveal>
        ))}

        {exercises.length === 0 && session ? (
          <EmptyState
            testID="no-exercises"
            icon="🤷"
            message="No exercises for this mode today"
            actionLabel="Change mode"
            onAction={() => router.back()}
          />
        ) : null}
      </Screen>

      <Sheet
        testID="set-logger-sheet"
        visible={!!setLoggerState}
        onClose={() => setSetLoggerState(null)}
        title={setLoggerState?.exercise.name ?? ''}
      >
        {setLoggerState ? (
          <SetLogger
            setNumber={setLoggerState.setNumber}
            defaultWeight={setLoggerState.defaultWeight}
            defaultReps={setLoggerState.defaultReps}
            onSave={handleSaveSet}
            onCancel={() => setSetLoggerState(null)}
          />
        ) : null}
      </Sheet>

      <Modal visible={showRest} transparent animationType="fade" onRequestClose={() => setShowRest(false)}>
        <View style={{
          flex: 1,
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: ELEVATION.scrim,
        }}>
          <View style={{
            backgroundColor: SURFACES.surface,
            borderWidth: 1,
            borderColor: BORDER,
            borderRadius: 20,
            padding: SPACING.xl,
            marginHorizontal: SPACING.lg,
            width: 288,
          }}>
            {restSeconds !== null ? (
              <RestTimer seconds={restSeconds} onDone={() => setShowRest(false)} />
            ) : null}
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  )
}
