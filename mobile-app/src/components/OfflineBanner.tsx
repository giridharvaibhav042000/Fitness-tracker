import { useEffect, useState } from 'react'
import { View, Text } from 'react-native'
import NetInfo from '@react-native-community/netinfo'
import { STATUS, SURFACES, SPACING, TYPE } from '../theme/tokens'

export default function OfflineBanner() {
  const [offline, setOffline] = useState(false)

  useEffect(() => {
    const unsub = NetInfo.addEventListener(state => setOffline(!state.isConnected))
    return () => unsub()
  }, [])

  if (!offline) return null
  return (
    <View
      accessibilityRole="alert"
      style={{ backgroundColor: STATUS.bad, paddingHorizontal: SPACING.lg, paddingVertical: SPACING.sm }}
    >
      <Text className="font-body" style={{ color: SURFACES.bg, textAlign: 'center', fontSize: TYPE.caption }}>
        No internet — changes saved locally
      </Text>
    </View>
  )
}
