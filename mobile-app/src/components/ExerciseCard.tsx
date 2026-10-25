import { View, Text, Pressable } from 'react-native'
import Card from './ui/Card'
import { SPACING, BRAND, SURFACES, BORDER, TEXT, INTERACTION } from '../theme/tokens'
import { usePressed, PRESSED_STYLE } from './ui/usePressed'

type Props = {
  exercise: { name: string; sets: number; reps: string; compulsory?: boolean }
  logs: any[]
  lastSet: { weight: number; reps: number } | null
  onLogSet: (setNumber: number, weight: number, reps: number) => void
  onEditSet: (logId: string, weight: number, reps: number) => void
}

const PROGRESSION_STEP_KG = 2.5

export default function ExerciseCard({ exercise, logs, lastSet, onLogSet }: Props) {
  const { pressed, pressHandlers } = usePressed()
  const logged = logs.filter(l => l.exercise_name === exercise.name)
  const done   = logged.length >= exercise.sets
  const suggestWeight = lastSet ? lastSet.weight + PROGRESSION_STEP_KG : null

  return (
    <Card testID={`exercise-card-${exercise.name}`} elevation={done ? 'flat' : 'default'}>
      <View style={{
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
        marginBottom: SPACING.sm,
      }}>
        <View style={{ flex: 1 }}>
          <Text className="text-text font-display text-base">{exercise.name}</Text>
          <Text className="text-soft font-body text-xs">{exercise.sets} sets × {exercise.reps} reps</Text>
        </View>
        {done ? (
          <View style={{
            paddingHorizontal: SPACING.sm,
            paddingVertical: 2,
            borderRadius: 999,
            borderWidth: 1,
            borderColor: BRAND.primary,
          }}>
            <Text className="font-body text-xs" style={{ color: BRAND.primary }}>Done</Text>
          </View>
        ) : null}
      </View>

      {suggestWeight !== null && !done ? (
        <Text className="font-body text-xs" style={{ color: BRAND.accent, marginBottom: SPACING.sm }}>
          ↑ Try {suggestWeight}kg (last: {lastSet!.weight}kg × {lastSet!.reps})
        </Text>
      ) : null}

      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: SPACING.sm, alignItems: 'center' }}>
        {logged.map(log => (
          <View
            key={log.id}
            accessible
            accessibilityLabel={`Logged ${log.weight} kilograms for ${log.reps} reps`}
            style={{
              backgroundColor: SURFACES.surface,
              borderWidth: 1,
              borderColor: BORDER,
              borderRadius: 8,
              paddingHorizontal: SPACING.sm,
              paddingVertical: SPACING.xs,
            }}
          >
            <Text className="font-mono text-xs" style={{ color: TEXT.primary }}>
              {log.weight}kg × {log.reps}
            </Text>
          </View>
        ))}

        {!done ? (
          <Pressable
            testID={`log-set-${exercise.name}`}
            onPress={() => onLogSet(logged.length + 1, lastSet?.weight ?? 0, parseInt(exercise.reps) || 8)}
            {...pressHandlers}
            accessibilityRole="button"
            accessibilityLabel={`Log set ${logged.length + 1} of ${exercise.name}`}
            hitSlop={INTERACTION.hitSlop}
            style={[
              {
                minHeight: 44,
                justifyContent: 'center',
                paddingHorizontal: SPACING.lg,
                borderRadius: 999,
                borderWidth: 1,
                borderColor: BRAND.primary,
              },
              pressed ? PRESSED_STYLE : null,
            ]}
          >
            <Text className="font-display text-xs" style={{ color: BRAND.primary }}>
              + Set {logged.length + 1}
            </Text>
          </Pressable>
        ) : null}
      </View>
    </Card>
  )
}
