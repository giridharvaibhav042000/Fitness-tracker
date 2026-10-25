import { Text } from 'react-native'
import { useWorkoutPlan } from '../../../src/hooks/useWorkoutPlan'
import Screen from '../../../src/components/ui/Screen'
import Card from '../../../src/components/ui/Card'
import EmptyState from '../../../src/components/ui/EmptyState'
import BackLink from '../../../src/components/ui/BackLink'
import Reveal from '../../../src/components/ui/Reveal'
import { SPACING, TYPE, BRAND, TEXT } from '../../../src/theme/tokens'

export default function WeekPlanScreen() {
  const { allWeeks, weekIndex, goal } = useWorkoutPlan()

  return (
    <Screen testID="week-plan">
      <BackLink />
      <Reveal>
        <Text className="text-text font-display" style={{ fontSize: TYPE.displayMd }}>6-Week Cycle</Text>
        <Text className="text-soft font-body text-sm capitalize" style={{ marginBottom: SPACING.xl }}>{goal}</Text>
      </Reveal>

      {allWeeks.length === 0 ? (
        <EmptyState testID="week-plan-empty" icon="🗓️" message="Select a goal to see your cycle" />
      ) : null}

      {allWeeks.map((w: any, i: number) => {
        const current = i === weekIndex
        return (
          <Reveal key={i} index={i} style={{ marginBottom: SPACING.md }}>
            <Card
              testID={`week-${i + 1}`}
              elevation={current ? 'elevated' : 'default'}
              accessible
              accessibilityLabel={`Week ${i + 1}${current ? ', current week' : ''}: ${w.sets} sets, ${w.reps} reps, ${w.rest} seconds rest`}
              style={current ? { borderColor: BRAND.primary } : undefined}
            >
              <Text
                className="font-display text-base"
                style={{ color: current ? BRAND.primary : TEXT.primary, marginBottom: SPACING.xs }}
              >
                Week {i + 1}{current ? '  ← Current' : ''}
              </Text>
              <Text className="text-soft font-body text-xs">
                {w.sets} sets · {w.reps} reps · {w.rest}s rest
              </Text>
            </Card>
          </Reveal>
        )
      })}
    </Screen>
  )
}
