import { useState } from 'react'
import { View, Text } from 'react-native'
import { router } from 'expo-router'
import { useAuth } from '../../src/hooks/useAuth'
import Screen from '../../src/components/ui/Screen'
import Button from '../../src/components/ui/Button'
import TextField from '../../src/components/ui/TextField'
import Reveal from '../../src/components/ui/Reveal'
import { SPACING, TYPE, STATUS } from '../../src/theme/tokens'

export default function LoginScreen() {
  const { signIn }        = useAuth()
  const [email, setEmail] = useState('')
  const [pass, setPass]   = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy]   = useState(false)

  async function handleLogin() {
    if (!email || !pass) { setError('Enter email and password'); return }
    setBusy(true); setError('')
    const { error: e } = await signIn(email, pass)
    setBusy(false)
    if (e) { setError(e.message); return }
    router.replace('/(tabs)')
  }

  return (
    <Screen testID="login" scroll={false} keyboardAvoiding>
      <View style={{ flex: 1, justifyContent: 'center' }}>
        <Reveal>
          <Text className="text-primary font-display" style={{ fontSize: TYPE.stat, letterSpacing: 2 }}>
            FITNESS
          </Text>
          <Text className="text-soft font-body text-base" style={{ marginBottom: SPACING.xl * 1.5 }}>
            Track. Progress. Perform.
          </Text>
        </Reveal>

        <Reveal index={1}>
          <TextField
            testID="login-email"
            value={email}
            onChangeText={setEmail}
            label="Email"
            placeholder="you@example.com"
            autoCapitalize="none"
            keyboardType="email-address"
            style={{ marginBottom: SPACING.md }}
          />
          <TextField
            testID="login-password"
            value={pass}
            onChangeText={setPass}
            label="Password"
            placeholder="••••••••"
            secureTextEntry
            style={{ marginBottom: SPACING.lg }}
          />

          {error ? (
            <Text
              testID="login-error"
              accessibilityRole="alert"
              className="font-body text-sm"
              style={{ color: STATUS.bad, marginBottom: SPACING.md }}
            >
              {error}
            </Text>
          ) : null}

          <Button
            testID="login-submit"
            label={busy ? 'Signing in…' : 'Sign In'}
            disabled={busy}
            onPress={handleLogin}
          />
        </Reveal>
      </View>
    </Screen>
  )
}
