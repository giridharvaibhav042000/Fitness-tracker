import { useEffect, useState } from 'react'
import { View, Text } from 'react-native'
import { router } from 'expo-router'
import { getWorkoutStreak, getBestStreak } from '../../src/services/workoutService'
import { getLogsByDate, calcTotals, todayStr } from '../../src/services/nutritionService'
import MacroRing from '../../src/components/MacroRing'
import Screen from '../../src/components/ui/Screen'
import Card from '../../src/components/ui/Card'
import StatTile from '../../src/components/ui/StatTile'
import SectionHeader from '../../src/components/ui/SectionHeader'
import Reveal from '../../src/components/ui/Reveal'
import { CALORIE_TARGET } from '../../src/config/targets'
import { SPACING, TYPE, BRAND } from '../../src/theme/tokens'

const QUICK_LOG = [
  { icon: '💪', label: 'Workout', route: '/(tabs)/workout', accent: 'primary' as const },
  { icon: '🥗', label: 'Meal',    route: '/(tabs)/nutrition', accent: 'accent' as const },
]

export default function HomeScreen() {
  const [streak, setStreak]     = useState(0)
  const [best, setBest]         = useState(0)
  const [totals, setTotals]     = useState({ protein: 0, carbs: 0, fats: 0, fiber: 0 })
  const [calories, setCalories] = useState(0)

  async function load() {
    const [s, b, meals] = await Promise.all([
      getWorkoutStreak(),
      getBestStreak(),
      getLogsByDate(todayStr()),
    ])
    setStreak(s); setBest(b)
    const t = calcTotals(meals)
    setTotals(t)
    setCalories(t.protein * 4 + t.carbs * 4 + t.fats * 9)
  }

  useEffect(() => { load() }, [])

  const dateLabel = new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' })
  const remaining = Math.max(0, CALORIE_TARGET - Math.round(calories))

  return (
    <Screen onRefresh={load} testID="home">
      <Reveal>
        <Text className="text-primary font-display" style={{ fontSize: TYPE.displayLg, letterSpacing: 1 }}>
          FITNESS
        </Text>
        <Text className="text-soft font-body text-sm" style={{ marginBottom: SPACING.xl }}>{dateLabel}</Text>
      </Reveal>

      <Reveal index={1}>
        <View style={{ flexDirection: 'row', gap: SPACING.md, marginBottom: SPACING.md }}>
          <View style={{ flex: 1 }}>
            <StatTile testID="stat-streak" label="Day streak" value={streak} accent="primary" />
          </View>
          <View style={{ flex: 1 }}>
            <StatTile testID="stat-best" label="Best streak" value={best} accent="accent" />
          </View>
        </View>
      </Reveal>

      <Reveal index={2}>
        <Card
          testID="calorie-card"
          accessible
          accessibilityLabel={`Today's calories: ${Math.round(calories)} of ${CALORIE_TARGET} kilocalories, ${remaining} remaining`}
          style={{ flexDirection: 'row', alignItems: 'center', marginBottom: SPACING.xl }}
        >
          <MacroRing calories={calories} target={CALORIE_TARGET} size={90} />
          <View style={{ marginLeft: SPACING.lg, flex: 1 }}>
            <Text className="text-text font-display text-base" style={{ marginBottom: SPACING.xs }}>
              Today's Calories
            </Text>
            <Text className="text-soft font-body text-xs">
              {Math.round(calories)} / {CALORIE_TARGET} kcal
            </Text>
            <Text className="font-mono text-xs" style={{ color: BRAND.accent, marginTop: SPACING.xs }}>
              {remaining} kcal left
            </Text>
            <Text className="text-muted font-body text-xs" style={{ marginTop: SPACING.xs }}>
              P {Math.round(totals.protein)}g · C {Math.round(totals.carbs)}g · F {Math.round(totals.fats)}g
            </Text>
          </View>
        </Card>
      </Reveal>

      <Reveal index={3}>
        <SectionHeader title="Quick Log" />
        <View style={{ flexDirection: 'row', gap: SPACING.md }}>
          {QUICK_LOG.map(item => (
            <View key={item.label} style={{ flex: 1 }}>
              <Card
                testID={`quick-${item.label.toLowerCase()}`}
                elevation="elevated"
                onPress={() => router.push(item.route as any)}
                accessible
                accessibilityLabel={`Log ${item.label}`}
                style={{ alignItems: 'center' }}
              >
                <Text style={{ fontSize: 22, marginBottom: SPACING.xs }}>{item.icon}</Text>
                <Text
                  className="font-display text-sm"
                  style={{ color: item.accent === 'primary' ? BRAND.primary : BRAND.accent }}
                >
                  {item.label}
                </Text>
              </Card>
            </View>
          ))}
        </View>
      </Reveal>
    </Screen>
  )
}
