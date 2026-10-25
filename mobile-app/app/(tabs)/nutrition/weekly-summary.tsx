import { useEffect, useState } from 'react'
import { View, Text } from 'react-native'
import { getWeekLogs } from '../../../src/services/nutritionService'
import Screen from '../../../src/components/ui/Screen'
import Card from '../../../src/components/ui/Card'
import EmptyState from '../../../src/components/ui/EmptyState'
import BackLink from '../../../src/components/ui/BackLink'
import Reveal from '../../../src/components/ui/Reveal'
import { SPACING, TYPE, BRAND } from '../../../src/theme/tokens'

export default function WeeklySummaryScreen() {
  const [week, setWeek] = useState<Record<string, any>>({})
  useEffect(() => { getWeekLogs().then(setWeek) }, [])
  const days = Object.keys(week).sort()

  return (
    <Screen testID="weekly-summary">
      <BackLink />
      <Reveal>
        <Text className="text-text font-display" style={{ fontSize: TYPE.displayMd, marginBottom: SPACING.lg }}>
          Weekly Summary
        </Text>
      </Reveal>

      {days.length === 0 ? (
        <EmptyState testID="week-empty" icon="📊" message="No meals logged this week yet" />
      ) : null}

      {days.map((d, i) => (
        <Reveal key={d} index={i} style={{ marginBottom: SPACING.sm }}>
          <Card
            testID={`day-${d}`}
            accessible
            accessibilityLabel={`${d}: ${Math.round(week[d].calories)} kilocalories, protein ${Math.round(week[d].protein)} grams, carbs ${Math.round(week[d].carbs)} grams, fats ${Math.round(week[d].fats)} grams`}
          >
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline' }}>
              <Text className="text-soft font-body text-xs">{d}</Text>
              <Text className="font-mono text-sm" style={{ color: BRAND.primary }}>
                {Math.round(week[d].calories)} kcal
              </Text>
            </View>
            <Text className="text-text font-body" style={{ marginTop: SPACING.xs }}>
              P {Math.round(week[d].protein)}g · C {Math.round(week[d].carbs)}g · F {Math.round(week[d].fats)}g
            </Text>
          </Card>
        </Reveal>
      ))}
    </Screen>
  )
}
