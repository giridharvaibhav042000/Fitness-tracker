import { View, Text, Pressable } from 'react-native'
import Card from './ui/Card'
import { usePressed, PRESSED_STYLE } from './ui/usePressed'
import { SPACING, BRAND, SURFACES, BORDER, TEXT, TYPE, STATUS, INTERACTION } from '../theme/tokens'

type Props = {
  exercise: {
    name: string
    sets: number
    reps: string
    rest?: number
    muscle?: string
    compulsory?: boolean
  }
  logs: any[]
  lastSet: { weight: number; reps: number } | null
  onLogSet: (setNumber: number, weight: number, reps: number) => void
  onEditSet: (logId: string, weight: number, reps: number) => void
}

const PROGRESSION_STEP_KG = 2.5

/**
 * One bar per target set, filled as sets are logged. This is the card's
 * primary signal: the previous design stated "2 sets x 3-5 reps" and showed
 * nothing about how many of those sets were done.
 */
function SetPips({ total, done }: { total: number; done: number }) {
  return (
    <View
      style={{ flexDirection: 'row', gap: 4 }}
      accessible
      accessibilityLabel={`${done} of ${total} sets logged`}
    >
      {Array.from({ length: total }, (_, i) => (
        <View
          key={i}
          testID={`pip-${i}${i < done ? '-done' : ''}`}
          style={{
            width: 18,
            height: 4,
            borderRadius: 2,
            backgroundColor: i < done ? BRAND.primary : BORDER,
          }}
        />
      ))}
    </View>
  )
}

function LogSetButton({ label, onPress, accessibilityLabel, testID }: {
  label: string
  onPress: () => void
  accessibilityLabel: string
  testID: string
}) {
  const { pressed, pressHandlers } = usePressed()

  return (
    <Pressable
      testID={testID}
      onPress={onPress}
      {...pressHandlers}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      hitSlop={INTERACTION.hitSlop}
      style={[
        {
          minHeight: 44,
          minWidth: 64,
          alignItems: 'center',
          justifyContent: 'center',
          paddingHorizontal: SPACING.md,
          borderRadius: 12,
          backgroundColor: BRAND.primary,
        },
        pressed ? PRESSED_STYLE : null,
      ]}
    >
      <Text className="font-display" style={{ color: SURFACES.bg, fontSize: 13 }}>{label}</Text>
    </Pressable>
  )
}

export default function ExerciseCard({ exercise, logs, lastSet, onLogSet }: Props) {
  const logged = logs.filter(l => l.exercise_name === exercise.name)
  const done   = logged.length >= exercise.sets
  const suggestWeight = lastSet ? lastSet.weight + PROGRESSION_STEP_KG : null

  // Optional work recedes so the compulsory lifts read first.
  const optional = exercise.compulsory === false

  const meta = [
    `${exercise.sets} × ${exercise.reps}`,
    exercise.rest ? `${exercise.rest}s rest` : null,
  ].filter(Boolean).join('  ·  ')

  return (
    <Card
      testID={`exercise-card-${exercise.name}`}
      elevation={done ? 'flat' : 'default'}
      style={{ paddingVertical: SPACING.md, opacity: optional && !done ? 0.82 : 1 }}
    >
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: SPACING.md }}>
        <View style={{ flex: 1 }}>
          {exercise.muscle ? (
            <Text
              className="font-body"
              numberOfLines={1}
              style={{
                color: TEXT.muted,
                fontSize: TYPE.label,
                letterSpacing: 1.2,
                textTransform: 'uppercase',
                marginBottom: 2,
              }}
            >
              {exercise.muscle}
            </Text>
          ) : null}

          <Text
            className="font-display"
            numberOfLines={2}
            style={{ color: done ? TEXT.soft : TEXT.primary, fontSize: 17, lineHeight: 22 }}
          >
            {exercise.name}
          </Text>

          <Text className="font-mono" style={{ color: TEXT.soft, fontSize: 12, marginTop: 2 }}>
            {meta}
          </Text>

          <View style={{ marginTop: SPACING.sm }}>
            <SetPips total={exercise.sets} done={logged.length} />
          </View>
        </View>

        {done ? (
          <View
            testID={`exercise-done-${exercise.name}`}
            accessible
            accessibilityLabel="All sets complete"
            style={{
              minHeight: 44,
              minWidth: 64,
              alignItems: 'center',
              justifyContent: 'center',
              paddingHorizontal: SPACING.md,
              borderRadius: 12,
              borderWidth: 1,
              borderColor: STATUS.good,
            }}
          >
            <Text className="font-display" style={{ color: STATUS.good, fontSize: 13 }}>✓ Done</Text>
          </View>
        ) : (
          <LogSetButton
            testID={`log-set-${exercise.name}`}
            label={`Set ${logged.length + 1}`}
            accessibilityLabel={`Log set ${logged.length + 1} of ${exercise.name}`}
            onPress={() => onLogSet(logged.length + 1, lastSet?.weight ?? 0, parseInt(exercise.reps) || 8)}
          />
        )}
      </View>

      {suggestWeight !== null && !done ? (
        <Text className="font-body" style={{ color: BRAND.accent, fontSize: 12, marginTop: SPACING.sm }}>
          ↑ Try {suggestWeight}kg · last {lastSet!.weight}kg × {lastSet!.reps}
        </Text>
      ) : null}

      {logged.length > 0 ? (
        <View style={{
          flexDirection: 'row',
          flexWrap: 'wrap',
          gap: SPACING.xs,
          marginTop: SPACING.sm,
          paddingTop: SPACING.sm,
          borderTopWidth: 1,
          borderTopColor: BORDER,
        }}>
          {logged.map(log => (
            <View
              key={log.id}
              accessible
              accessibilityLabel={`Logged ${log.weight} kilograms for ${log.reps} reps`}
              style={{
                backgroundColor: SURFACES.surface,
                borderRadius: 6,
                paddingHorizontal: SPACING.sm,
                paddingVertical: 3,
              }}
            >
              <Text className="font-mono" style={{ color: TEXT.soft, fontSize: 11 }}>
                {log.weight}kg × {log.reps}
              </Text>
            </View>
          ))}
        </View>
      ) : null}
    </Card>
  )
}
