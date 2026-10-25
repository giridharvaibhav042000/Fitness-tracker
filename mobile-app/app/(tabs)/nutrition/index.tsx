import { View, Text, Pressable, Alert } from 'react-native'
import { router } from 'expo-router'
import { useNutrition } from '../../../src/hooks/useNutrition'
import MacroBar from '../../../src/components/MacroBar'
import Screen from '../../../src/components/ui/Screen'
import Card from '../../../src/components/ui/Card'
import SectionHeader from '../../../src/components/ui/SectionHeader'
import EmptyState from '../../../src/components/ui/EmptyState'
import Button from '../../../src/components/ui/Button'
import Reveal from '../../../src/components/ui/Reveal'
import { MACRO_TARGETS } from '../../../src/config/targets'
import { CHART_COLORS, SPACING, TEXT, STATUS, INTERACTION } from '../../../src/theme/tokens'
import { usePressed, PRESSED_STYLE } from '../../../src/components/ui/usePressed'

function DateStep({ label, dir, disabled, onPress }: {
  label: string
  dir: 'previous' | 'next'
  disabled?: boolean
  onPress: () => void
}) {
  const { pressed, pressHandlers } = usePressed()

  return (
    <Pressable
      testID={`date-${dir}`}
      onPress={onPress}
      {...pressHandlers}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityLabel={`${dir === 'previous' ? 'Previous' : 'Next'} day`}
      accessibilityState={{ disabled: !!disabled }}
      hitSlop={INTERACTION.hitSlop}
      style={[
        { minWidth: 44, minHeight: 44, alignItems: 'center', justifyContent: 'center' },
        disabled ? { opacity: INTERACTION.disabledOpacity } : null,
        pressed && !disabled ? PRESSED_STYLE : null,
      ]}
    >
      <Text className="text-xl" style={{ color: disabled ? TEXT.muted : TEXT.soft }}>{label}</Text>
    </Pressable>
  )
}

function RemoveButton({ label, onPress, testID }: { label: string; onPress: () => void; testID: string }) {
  const { pressed, pressHandlers } = usePressed()

  return (
    <Pressable
      testID={testID}
      onPress={onPress}
      {...pressHandlers}
      accessibilityRole="button"
      accessibilityLabel={`Remove ${label}`}
      hitSlop={INTERACTION.hitSlop}
      style={[
        { minWidth: 44, minHeight: 44, alignItems: 'flex-end', justifyContent: 'center' },
        pressed ? PRESSED_STYLE : null,
      ]}
    >
      <Text className="font-body text-sm" style={{ color: STATUS.bad }}>✕</Text>
    </Pressable>
  )
}

export default function NutritionScreen() {
  const { meals, totals, removeMeal, selectedDate, changeDate, todayStr } = useNutrition()
  const calories = totals.protein * 4 + totals.carbs * 4 + totals.fats * 9
  const isToday  = selectedDate === todayStr

  function shiftDate(n: number) {
    const d = new Date(selectedDate)
    d.setDate(d.getDate() + n)
    changeDate(d.toISOString().split('T')[0])
  }

  function confirmRemove(meal: any) {
    Alert.alert('Remove meal', `Delete ${meal.name ?? 'this meal'}?`, [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: () => removeMeal(meal.id) },
    ])
  }

  return (
    <Screen testID="nutrition">
      <Reveal>
        <View style={{
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'space-between',
          marginBottom: SPACING.lg,
        }}>
          <DateStep label="‹" dir="previous" onPress={() => shiftDate(-1)} />
          <Text className="text-text font-display text-base">{isToday ? 'Today' : selectedDate}</Text>
          <DateStep label="›" dir="next" disabled={isToday} onPress={() => shiftDate(1)} />
        </View>
      </Reveal>

      <Reveal index={1}>
        <Card testID="macro-card" style={{ marginBottom: SPACING.xl }}>
          <View style={{
            flexDirection: 'row',
            justifyContent: 'space-between',
            alignItems: 'baseline',
            marginBottom: SPACING.md,
          }}>
            <Text className="text-text font-display text-lg">Macros</Text>
            <Text className="text-primary font-mono text-sm">{Math.round(calories)} kcal</Text>
          </View>
          <MacroBar label="Protein" value={totals.protein} target={MACRO_TARGETS.protein} color={CHART_COLORS.protein} />
          <MacroBar label="Carbs"   value={totals.carbs}   target={MACRO_TARGETS.carbs}   color={CHART_COLORS.carbs} />
          <MacroBar label="Fats"    value={totals.fats}    target={MACRO_TARGETS.fats}    color={CHART_COLORS.fats} />
        </Card>
      </Reveal>

      <SectionHeader
        testID="meals-header"
        title="Meals"
        actionLabel="+ Add Meal"
        onAction={() => router.push('/(tabs)/nutrition/add-meal' as any)}
      />

      {meals.length === 0 ? (
        <EmptyState
          testID="meals-empty"
          icon="🍽️"
          message={`No meals logged${isToday ? ' today' : ` on ${selectedDate}`}`}
          actionLabel="Add your first meal"
          onAction={() => router.push('/(tabs)/nutrition/add-meal' as any)}
        />
      ) : null}

      {meals.map((meal, i) => (
        <Reveal key={meal.id} index={i} style={{ marginBottom: SPACING.sm }}>
          <Card style={{ flexDirection: 'row', alignItems: 'center' }}>
            <View style={{ flex: 1 }}>
              <Text className="text-text font-body">{meal.name ?? 'Meal'}</Text>
              <Text className="text-muted font-body text-xs">
                P {meal.protein}g · C {meal.carbs}g · F {meal.fats}g
              </Text>
            </View>
            <RemoveButton
              testID={`meal-remove-${meal.id}`}
              label={meal.name ?? 'meal'}
              onPress={() => confirmRemove(meal)}
            />
          </Card>
        </Reveal>
      ))}

      <View style={{ marginTop: SPACING.lg }}>
        <Button
          testID="weekly-summary"
          label="View Weekly Summary →"
          variant="ghost"
          onPress={() => router.push('/(tabs)/nutrition/weekly-summary' as any)}
        />
      </View>
    </Screen>
  )
}
