import { Text } from 'react-native'
import { router } from 'expo-router'
import { useProgress } from '../../../src/hooks/useProgress'
import Screen from '../../../src/components/ui/Screen'
import Card from '../../../src/components/ui/Card'
import SectionHeader from '../../../src/components/ui/SectionHeader'
import EmptyState from '../../../src/components/ui/EmptyState'
import Reveal from '../../../src/components/ui/Reveal'
import { SPACING, TYPE, BRAND } from '../../../src/theme/tokens'

export default function ProgressScreen() {
  const { prs } = useProgress()
  const prList  = Object.entries(prs).sort(([a], [b]) => a.localeCompare(b))

  return (
    <Screen testID="progress">
      <Reveal>
        <Text className="text-text font-display" style={{ fontSize: TYPE.displayMd, marginBottom: SPACING.lg }}>
          Progress
        </Text>
      </Reveal>

      <SectionHeader
        testID="pr-header"
        title={`Personal Records${prList.length ? ` · ${prList.length}` : ''}`}
        actionLabel="Calculators"
        onAction={() => router.push('/(tabs)/progress/calculators' as any)}
      />

      {prList.length === 0 ? (
        <EmptyState
          testID="pr-empty"
          icon="🏅"
          message="No personal records yet. Log a workout and your first PR lands here."
          actionLabel="Start a workout"
          onAction={() => router.push('/(tabs)/workout' as any)}
        />
      ) : null}

      {prList.map(([exerciseName, pr]: any, i) => (
        <Reveal key={exerciseName} index={i} style={{ marginBottom: SPACING.sm }}>
          <Card
            testID={`pr-${exerciseName}`}
            accessible
            accessibilityLabel={`${exerciseName}: ${pr.weight} kilograms for ${pr.reps} reps`}
          >
            <Text className="text-text font-body">{exerciseName}</Text>
            <Text className="font-mono text-sm" style={{ color: BRAND.primary }}>
              {pr.weight}kg × {pr.reps} reps
            </Text>
            <Text className="text-muted font-body text-xs">{pr.achieved_at?.split('T')[0]}</Text>
          </Card>
        </Reveal>
      ))}
    </Screen>
  )
}
