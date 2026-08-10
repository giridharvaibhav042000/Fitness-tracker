import { useState, useCallback } from 'react'
import { View, ScrollView, RefreshControl, type StyleProp, type ViewStyle } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { SPACING, BRAND } from '../../theme/tokens'

export type ScreenProps = {
  children: React.ReactNode
  scroll?: boolean
  onRefresh?: () => Promise<void>
  padded?: boolean
  testID?: string
  style?: StyleProp<ViewStyle>
}

export default function Screen({ children, scroll = true, onRefresh, padded = true, testID, style }: ScreenProps) {
  const [refreshing, setRefreshing] = useState(false)

  const handleRefresh = useCallback(async () => {
    if (!onRefresh) return
    setRefreshing(true)
    try {
      await onRefresh()
    } finally {
      setRefreshing(false)
    }
  }, [onRefresh])

  const padding = padded ? SPACING.lg : 0

  if (!scroll) {
    return (
      <SafeAreaView className="flex-1 bg-bg" testID={testID} style={style}>
        <View style={{ flex: 1, padding }}>{children}</View>
      </SafeAreaView>
    )
  }

  return (
    <SafeAreaView className="flex-1 bg-bg" testID={testID} style={style}>
      <ScrollView
        testID={testID ? `${testID}-scroll` : 'screen-scroll'}
        contentContainerStyle={{ padding }}
        refreshControl={
          onRefresh
            ? <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} tintColor={BRAND.primary} />
            : undefined
        }
      >
        {children}
      </ScrollView>
    </SafeAreaView>
  )
}
