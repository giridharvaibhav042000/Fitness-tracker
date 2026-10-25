import '../global.css'
import { useEffect } from 'react'
import { Stack, router } from 'expo-router'
import { SafeAreaProvider } from 'react-native-safe-area-context'
import { useAuth } from '../src/hooks/useAuth'
import { registerOnlineListener } from '../src/services/offlineSync'
import { hydrateFromSupabase } from '../src/services/workoutService'
import { hydrateFromSupabase as hydrateNutrition } from '../src/services/nutritionService'
import OfflineBanner from '../src/components/OfflineBanner'

// Boot into the app, not the login screen. A restored session (or the auth
// bypass) then needs no redirect at all; only a genuinely missing user is
// bounced to `(auth)/login` by the effect below.
export const unstable_settings = { initialRouteName: '(tabs)' }

export default function RootLayout() {
  const { user, loading } = useAuth()

  useEffect(() => { registerOnlineListener() }, [])

  useEffect(() => {
    if (loading) return
    if (!user) { router.replace('/(auth)/login'); return }
    hydrateFromSupabase(user.id)
    hydrateNutrition(user.id)
  }, [user, loading])

  return (
    <SafeAreaProvider>
      <OfflineBanner />
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="(auth)" />
      </Stack>
    </SafeAreaProvider>
  )
}
