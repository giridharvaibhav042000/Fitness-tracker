import { useState, useEffect, useRef } from 'react'
import { View, Text } from 'react-native'
import * as Haptics from 'expo-haptics'
import Button from './ui/Button'
import { SPACING, BRAND } from '../theme/tokens'

type Props = { seconds: number; onDone: () => void }

export default function RestTimer({ seconds, onDone }: Props) {
  const [remaining, setRemaining] = useState(seconds)
  const intervalRef               = useRef<ReturnType<typeof setInterval> | null>(null)

  useEffect(() => {
    intervalRef.current = setInterval(() => {
      setRemaining(prev => {
        if (prev <= 1) {
          if (intervalRef.current) clearInterval(intervalRef.current)
          Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success)
          onDone()
          return 0
        }
        return prev - 1
      })
    }, 1000)
    return () => { if (intervalRef.current) clearInterval(intervalRef.current) }
  }, [])

  const mins = Math.floor(remaining / 60)
  const secs = remaining % 60
  const clock = `${mins}:${String(secs).padStart(2, '0')}`

  return (
    <View style={{ alignItems: 'center', paddingVertical: SPACING.lg }}>
      <Text className="text-soft font-body text-sm" style={{ marginBottom: SPACING.sm }}>Rest Timer</Text>
      <Text
        testID="rest-clock"
        className="font-mono"
        accessibilityLiveRegion="polite"
        accessibilityLabel={`${mins} minutes ${secs} seconds remaining`}
        style={{ color: BRAND.primary, fontSize: 44, marginBottom: SPACING.md }}
      >
        {clock}
      </Text>
      <Button testID="rest-skip" label="Skip" variant="ghost" onPress={onDone} />
    </View>
  )
}
