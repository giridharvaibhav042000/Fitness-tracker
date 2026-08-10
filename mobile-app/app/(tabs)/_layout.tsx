import { Tabs } from 'expo-router'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import Ionicons from '@expo/vector-icons/Ionicons'

export default function TabsLayout() {
  const insets = useSafeAreaInsets()

  return (
    <Tabs screenOptions={{
      headerShown: false,
      tabBarStyle: {
        backgroundColor: '#1a1a1a',
        borderTopColor: '#2a2a2a',
        height: 60 + insets.bottom,
        paddingBottom: 8 + insets.bottom,
      },
      tabBarActiveTintColor: '#f97316',
      tabBarInactiveTintColor: '#52525b',
    }}>
      <Tabs.Screen name="index"     options={{ title: 'Home',      tabBarLabel: 'Home',
        tabBarIcon: ({ color, size, focused }) => <Ionicons name={focused ? 'home' : 'home-outline'} size={size} color={color} /> }} />
      <Tabs.Screen name="workout"   options={{ title: 'Workout',   tabBarLabel: 'Workout',
        tabBarIcon: ({ color, size, focused }) => <Ionicons name={focused ? 'barbell' : 'barbell-outline'} size={size} color={color} /> }} />
      <Tabs.Screen name="nutrition" options={{ title: 'Nutrition', tabBarLabel: 'Nutrition',
        tabBarIcon: ({ color, size, focused }) => <Ionicons name={focused ? 'restaurant' : 'restaurant-outline'} size={size} color={color} /> }} />
      <Tabs.Screen name="progress"  options={{ title: 'Progress',  tabBarLabel: 'Progress',
        tabBarIcon: ({ color, size, focused }) => <Ionicons name={focused ? 'stats-chart' : 'stats-chart-outline'} size={size} color={color} /> }} />
      <Tabs.Screen name="more"      options={{ title: 'More',      tabBarLabel: 'More',
        tabBarIcon: ({ color, size, focused }) => <Ionicons name={focused ? 'menu' : 'menu-outline'} size={size} color={color} /> }} />
    </Tabs>
  )
}
