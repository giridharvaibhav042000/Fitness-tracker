import { useState } from 'react'
import { View, Text, ScrollView } from 'react-native'
import { useWorkoutSplit } from '../../../src/hooks/useWorkoutSplit'
import { SPLITS, SPLIT_META, isSplitRestDay } from '../../../src/data/splits'
import Screen from '../../../src/components/ui/Screen'
import Card from '../../../src/components/ui/Card'
import Chip from '../../../src/components/ui/Chip'
import Button from '../../../src/components/ui/Button'
import BackLink from '../../../src/components/ui/BackLink'
import Reveal from '../../../src/components/ui/Reveal'
import { SPACING, TYPE, TEXT, BRAND } from '../../../src/theme/tokens'

const SPLIT_ORDER = [
  SPLITS.FULL_BODY, SPLITS.AESTHETIC, SPLITS.MUSCLEWIKI, SPLITS.PPL,
  SPLITS.UPPER_LOWER, SPLITS.BRO_SPLIT, SPLITS.ARNOLD, SPLITS.RECOVERY,
  SPLITS.CARDIO, SPLITS.YOGA, SPLITS.REST_DAY,
]

const WEEK_DAYS = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday']

const META = SPLIT_META as Record<string, any>

export default function ProgramsScreen() {
  const { split: activeSplit, applySplit } = useWorkoutSplit()
  const [selSplit, setSelSplit] = useState(activeSplit)
  const [applied, setApplied]   = useState(false)

  const meta = META[selSplit]
  const isDirty = selSplit !== activeSplit

  async function handleApply() {
    await applySplit(selSplit)
    setApplied(true)
    setTimeout(() => setApplied(false), 2000)
  }

  return (
    <Screen testID="programs">
      <BackLink />
      <Reveal>
        <Text className="text-text font-display" style={{ fontSize: TYPE.displayMd, marginBottom: SPACING.lg }}>
          Training Split
        </Text>
      </Reveal>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={{ flexDirection: 'row', gap: SPACING.sm, paddingRight: SPACING.lg }}
        style={{ marginBottom: SPACING.lg }}
      >
        {SPLIT_ORDER.map(key => (
          <Chip
            key={key}
            testID={`split-${key}`}
            label={`${META[key].icon} ${META[key].label}`}
            selected={selSplit === key}
            onPress={() => setSelSplit(key)}
          />
        ))}
      </ScrollView>

      <Reveal index={1}>
        <Card testID="split-preview" elevation="elevated" style={{ marginBottom: SPACING.lg }}>
          <View style={{
            flexDirection: 'row',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: SPACING.sm,
          }}>
            <Text className="text-text font-display text-base">{meta.icon} {meta.label}</Text>
            <Text className="text-muted font-body text-xs">{meta.frequency}</Text>
          </View>
          <Text className="text-soft font-body text-xs" style={{ lineHeight: 20, marginBottom: SPACING.md }}>
            {meta.description}
          </Text>
          {WEEK_DAYS.map(day => {
            const isRest = isSplitRestDay(selSplit, day)
            return (
              <View
                key={day}
                style={{ flexDirection: 'row', alignItems: 'baseline', gap: SPACING.sm, marginBottom: SPACING.xs }}
              >
                <Text className="font-mono text-xs capitalize" style={{ color: TEXT.muted, width: 32 }}>
                  {day.slice(0, 3)}
                </Text>
                <Text
                  className="font-body text-xs"
                  style={{ flex: 1, color: TEXT.soft, fontStyle: isRest ? 'italic' : 'normal' }}
                >
                  {meta.dayLabels[day]}
                </Text>
              </View>
            )
          })}
        </Card>
      </Reveal>

      {applied ? (
        <Text
          testID="split-applied"
          accessibilityRole="alert"
          className="font-display text-sm"
          style={{ color: BRAND.primary, textAlign: 'center', paddingVertical: SPACING.md }}
        >
          ✓ Split applied
        </Text>
      ) : (
        <Button
          testID="split-apply"
          label={isDirty ? 'Apply Split' : 'No Changes'}
          disabled={!isDirty}
          onPress={handleApply}
        />
      )}
    </Screen>
  )
}
