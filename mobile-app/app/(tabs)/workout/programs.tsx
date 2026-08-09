import { useState } from 'react'
import { View, Text, ScrollView, TouchableOpacity } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { router } from 'expo-router'
import { useWorkoutSplit } from '../../../src/hooks/useWorkoutSplit'
import { SPLITS, SPLIT_META, isSplitRestDay } from '../../../src/data/splits'

const SPLIT_ORDER = [
  SPLITS.FULL_BODY, SPLITS.MUSCLEWIKI, SPLITS.PPL, SPLITS.UPPER_LOWER,
  SPLITS.BRO_SPLIT, SPLITS.ARNOLD, SPLITS.RECOVERY, SPLITS.CARDIO,
  SPLITS.YOGA, SPLITS.REST_DAY,
]

const WEEK_DAYS = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday']

const META = SPLIT_META as Record<string, any>

export default function ProgramsScreen() {
  const { split: activeSplit, applySplit } = useWorkoutSplit()
  const [selSplit, setSelSplit] = useState(activeSplit)
  const [applied, setApplied] = useState(false)

  const meta = META[selSplit]
  const isDirty = selSplit !== activeSplit

  async function handleApply() {
    await applySplit(selSplit)
    setApplied(true)
    setTimeout(() => setApplied(false), 2000)
  }

  return (
    <SafeAreaView className="flex-1 bg-bg">
      <ScrollView contentContainerStyle={{ padding: 16 }}>
        <TouchableOpacity onPress={() => router.back()} className="mb-2">
          <Text className="text-soft font-body">← Back</Text>
        </TouchableOpacity>
        <Text className="text-text font-display text-2xl mb-4">Training Split</Text>

        <ScrollView horizontal showsHorizontalScrollIndicator={false} className="mb-4">
          <View style={{ flexDirection: 'row', gap: 8 }}>
            {SPLIT_ORDER.map(key => {
              const m = META[key]
              const isActive = selSplit === key
              return (
                <TouchableOpacity key={key} onPress={() => setSelSplit(key)}
                  className={`px-4 py-2 rounded-full border ${isActive ? 'bg-primary border-primary' : 'border-border'}`}>
                  <Text className={isActive ? 'text-bg font-display text-sm' : 'text-soft font-body text-sm'}>
                    {m.icon} {m.label}
                  </Text>
                </TouchableOpacity>
              )
            })}
          </View>
        </ScrollView>

        <View className="bg-card border border-border rounded-xl p-4 mb-4">
          <View className="flex-row justify-between items-center mb-2">
            <Text className="text-text font-display text-base">{meta.icon} {meta.label}</Text>
            <Text className="text-muted font-body text-xs">{meta.frequency}</Text>
          </View>
          <Text className="text-soft font-body text-xs leading-5 mb-3">{meta.description}</Text>
          {WEEK_DAYS.map(day => {
            const isRest = isSplitRestDay(selSplit, day)
            return (
              <View key={day} className="flex-row items-baseline gap-2 mb-1">
                <Text className="text-muted font-mono text-xs w-8 capitalize">{day.slice(0, 3)}</Text>
                <Text className={`font-body text-xs flex-1 ${isRest ? 'text-muted italic' : 'text-soft'}`}>
                  {meta.dayLabels[day]}
                </Text>
              </View>
            )
          })}
        </View>

        <TouchableOpacity onPress={handleApply} disabled={!isDirty && !applied}
          className={`py-4 rounded-xl items-center ${applied ? 'bg-card border border-primary' : isDirty ? 'bg-primary' : 'bg-card'}`}>
          <Text className={`font-display text-sm ${applied ? 'text-primary' : isDirty ? 'text-bg' : 'text-muted'}`}>
            {applied ? '✓ Split Applied' : isDirty ? 'Apply Split' : 'No Changes'}
          </Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  )
}
