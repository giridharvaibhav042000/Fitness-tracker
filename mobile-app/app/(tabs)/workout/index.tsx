import { View, Text, ScrollView } from 'react-native'
import { router } from 'expo-router'
import { useWorkoutMode } from '../../../src/hooks/useWorkoutMode'
import { useWorkoutPlan } from '../../../src/hooks/useWorkoutPlan'
import { WORKOUT_MODES, MODE_LABELS } from '../../../src/data/programs'
import { GOALS, GOAL_META } from '../../../src/data/variations'
import { DAY_LABELS } from '../../../src/data/workouts'
import { SPLITS, SPLIT_META, isSplitRestDay } from '../../../src/data/splits'
import { useWorkoutSplit } from '../../../src/hooks/useWorkoutSplit'
import Screen from '../../../src/components/ui/Screen'
import Card from '../../../src/components/ui/Card'
import Chip from '../../../src/components/ui/Chip'
import SectionHeader from '../../../src/components/ui/SectionHeader'
import Reveal from '../../../src/components/ui/Reveal'
import { SPACING, TYPE, TEXT } from '../../../src/theme/tokens'

const WEEK_DAYS = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday']
const META = SPLIT_META as Record<string, any>
const MODE_LABEL = MODE_LABELS as Record<string, string>
const GOAL_LABEL = GOAL_META as Record<string, { label?: string }>

const SUB_SCREENS = [
  { icon: '🏋️', label: 'Programs',  route: '/(tabs)/workout/programs' },
  { icon: '📅', label: 'Week Plan', route: '/(tabs)/workout/week-plan' },
  { icon: '📚', label: 'Library',   route: '/(tabs)/workout/exercise-library' },
]

/** Horizontal chip rail. Keeps the three selectors visually identical. */
function ChipRail({ children }: { children: React.ReactNode }) {
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={{ flexDirection: 'row', gap: SPACING.sm, paddingRight: SPACING.lg }}
      style={{ marginBottom: SPACING.lg }}
    >
      {children}
    </ScrollView>
  )
}

export default function WorkoutScreen() {
  const { mode, applyMode } = useWorkoutMode()
  const { goal, setGoal, weekIndex, modifier } = useWorkoutPlan()
  const { split } = useWorkoutSplit()

  return (
    <Screen testID="workout">
      <Reveal>
        <Text className="text-text font-display" style={{ fontSize: TYPE.displayMd }}>Workout</Text>
        <Text className="text-soft font-body text-xs" style={{ marginBottom: SPACING.lg }}>
          {modifier
            ? `Week ${weekIndex + 1} · ${modifier.label} · ${modifier.sets} sets × ${modifier.reps}`
            : 'Pick a goal to start your cycle'}
        </Text>
      </Reveal>

      <SectionHeader title="Mode" />
      <ChipRail>
        {Object.entries(WORKOUT_MODES).map(([key, value]) => (
          <Chip
            key={key}
            testID={`mode-${value}`}
            label={MODE_LABEL[value as string] ?? (value as string)}
            selected={mode === value}
            onPress={() => applyMode(value)}
          />
        ))}
      </ChipRail>

      <SectionHeader title="Goal" />
      <ChipRail>
        {Object.entries(GOALS).map(([key, value]) => (
          <Chip
            key={key}
            testID={`goal-${value}`}
            label={GOAL_LABEL[value as string]?.label ?? (value as string)}
            selected={goal === value}
            onPress={() => setGoal(value)}
          />
        ))}
      </ChipRail>

      <SectionHeader title={`Days · ${META[split]?.label ?? 'Full Body'}`} />
      {WEEK_DAYS.map((day, i) => {
        const label = split === SPLITS.FULL_BODY
          ? DAY_LABELS[day as keyof typeof DAY_LABELS]
          : META[split]?.dayLabels?.[day]
        const isRest = isSplitRestDay(split, day)
        return (
          <Reveal key={day} index={i} style={{ marginBottom: SPACING.sm }}>
            <Card
              testID={`day-${day}`}
              onPress={() => router.push(`/(tabs)/workout/${day}` as any)}
              accessible
              accessibilityLabel={`${day}${label ? `, ${label}` : ''}${isRest ? ', rest day' : ''}`}
              style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}
            >
              <View style={{ flex: 1 }}>
                <Text className="text-text font-display text-sm capitalize">{day}</Text>
                {label ? (
                  <Text
                    className="font-body text-xs"
                    style={{ color: TEXT.soft, fontStyle: isRest ? 'italic' : 'normal' }}
                  >
                    {label}
                  </Text>
                ) : null}
              </View>
              <Text className="font-body text-lg" style={{ color: TEXT.muted }}>›</Text>
            </Card>
          </Reveal>
        )
      })}

      <View style={{ flexDirection: 'row', gap: SPACING.md, marginTop: SPACING.lg }}>
        {SUB_SCREENS.map(item => (
          <View key={item.label} style={{ flex: 1 }}>
            <Card
              testID={`link-${item.label.toLowerCase().replace(' ', '-')}`}
              onPress={() => router.push(item.route as any)}
              accessible
              accessibilityLabel={item.label}
              style={{ alignItems: 'center' }}
            >
              <Text style={{ fontSize: 20, marginBottom: SPACING.xs }}>{item.icon}</Text>
              <Text className="text-text font-display text-xs">{item.label}</Text>
            </Card>
          </View>
        ))}
      </View>
    </Screen>
  )
}
