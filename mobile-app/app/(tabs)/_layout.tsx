import { Tabs } from 'expo-router'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import Ionicons from '@expo/vector-icons/Ionicons'
import { SURFACES, BORDER, BRAND, TEXT, SPACING, TYPE } from '../../src/theme/tokens'

const TABS = [
  { name: 'index',     title: 'Home',      icon: 'home' },
  { name: 'workout',   title: 'Workout',   icon: 'barbell' },
  { name: 'nutrition', title: 'Nutrition', icon: 'restaurant' },
  { name: 'progress',  title: 'Progress',  icon: 'stats-chart' },
  { name: 'more',      title: 'More',      icon: 'menu' },
] as const

export default function TabsLayout() {
  const insets = useSafeAreaInsets()

  return (
    <Tabs screenOptions={{
      headerShown: false,
      tabBarStyle: {
        backgroundColor: SURFACES.surface,
        borderTopColor: BORDER,
        height: 60 + insets.bottom,
        paddingTop: SPACING.sm,
        paddingBottom: SPACING.sm + insets.bottom,
      },
      tabBarLabelStyle: { fontSize: TYPE.label, marginTop: 2 },
      tabBarActiveTintColor: BRAND.primary,
      tabBarInactiveTintColor: TEXT.muted,
    }}>
      {TABS.map(tab => (
        <Tabs.Screen
          key={tab.name}
          name={tab.name}
          options={{
            title: tab.title,
            tabBarLabel: tab.title,
            // RN 0.88 widened this to `string | number | NativeColorValue | null`,
            // while the icon font takes only a string. Every colour reaching here
            // comes from the hex tokens above, so anything else is dropped.
            tabBarIcon: ({ color, size, focused }) => (
              <Ionicons
                name={focused ? tab.icon : `${tab.icon}-outline`}
                size={size}
                color={typeof color === 'string' ? color : undefined}
              />
            ),
          }}
        />
      ))}
    </Tabs>
  )
}
