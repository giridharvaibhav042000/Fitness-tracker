import { useState } from 'react'
import { View, Text, FlatList, Pressable, Linking } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { getAllExercises } from '../../../src/data/workouts'
import Card from '../../../src/components/ui/Card'
import TextField from '../../../src/components/ui/TextField'
import EmptyState from '../../../src/components/ui/EmptyState'
import BackLink from '../../../src/components/ui/BackLink'
import { SPACING, TYPE, BRAND, INTERACTION } from '../../../src/theme/tokens'

const ALL_EXERCISES = getAllExercises()

export default function ExerciseLibraryScreen() {
  const [query, setQuery] = useState('')

  const filtered = query.trim()
    ? ALL_EXERCISES.filter(e => e.name.toLowerCase().includes(query.toLowerCase()))
    : ALL_EXERCISES

  // FlatList, not Screen: the list is long enough that virtualisation matters,
  // and a ScrollView-wrapped list loses it.
  return (
    <SafeAreaView className="flex-1 bg-bg" testID="exercise-library">
      <View style={{ padding: SPACING.lg, paddingBottom: 0 }}>
        <BackLink />
        <Text className="text-text font-display" style={{ fontSize: TYPE.displayMd, marginBottom: SPACING.lg }}>
          Exercise Library
        </Text>
        <TextField
          testID="exercise-search"
          value={query}
          onChangeText={setQuery}
          placeholder="Search exercises..."
          label="Search"
          surface="card"
          autoCapitalize="none"
          style={{ marginBottom: SPACING.lg }}
        />
        <Text className="text-muted font-body text-xs" style={{ marginBottom: SPACING.sm }}>
          {filtered.length} exercise{filtered.length === 1 ? '' : 's'}
        </Text>
      </View>

      <FlatList
        data={filtered}
        keyExtractor={item => item.name}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ padding: SPACING.lg, paddingTop: 0 }}
        ItemSeparatorComponent={() => <View style={{ height: SPACING.sm }} />}
        renderItem={({ item }) => (
          <Card testID={`exercise-${item.name}`}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' }}>
              <View style={{ flex: 1 }}>
                <Text className="text-text font-display text-sm">{item.name}</Text>
                <Text className="text-soft font-body text-xs">{item.muscle}</Text>
                <Text className="text-muted font-body text-xs">{item.sets} sets × {item.reps} reps</Text>
              </View>
              {item.youtube ? (
                <Pressable
                  testID={`watch-${item.name}`}
                  onPress={() => Linking.openURL(item.youtube)}
                  accessibilityRole="link"
                  accessibilityLabel={`Watch ${item.name} demonstration`}
                  hitSlop={INTERACTION.hitSlop}
                  style={({ pressed }) => [
                    {
                      minHeight: 44,
                      justifyContent: 'center',
                      paddingHorizontal: SPACING.md,
                      marginLeft: SPACING.sm,
                      borderRadius: 999,
                      borderWidth: 1,
                      borderColor: BRAND.accent,
                    },
                    pressed
                      ? { opacity: INTERACTION.pressedOpacity, transform: [{ scale: INTERACTION.pressedScale }] }
                      : null,
                  ]}
                >
                  <Text className="font-body text-xs" style={{ color: BRAND.accent }}>▶ Watch</Text>
                </Pressable>
              ) : null}
            </View>
          </Card>
        )}
        ListEmptyComponent={
          <EmptyState
            testID="exercise-empty"
            icon="🔍"
            message={`No exercises match "${query.trim()}"`}
            actionLabel="Clear search"
            onAction={() => setQuery('')}
          />
        }
      />
    </SafeAreaView>
  )
}
