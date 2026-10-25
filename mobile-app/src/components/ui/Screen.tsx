import { useState, useCallback } from 'react'
import { View, ScrollView, RefreshControl, KeyboardAvoidingView, Platform, type StyleProp, type ViewStyle } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { SPACING, BRAND } from '../../theme/tokens'

export type ScreenProps = {
  children: React.ReactNode
  scroll?: boolean
  onRefresh?: () => Promise<void>
  padded?: boolean
  /** Lifts the content above the software keyboard. For screens that are mostly inputs. */
  keyboardAvoiding?: boolean
  testID?: string
  style?: StyleProp<ViewStyle>
}

export default function Screen({ children, scroll = true, onRefresh, padded = true, keyboardAvoiding = false, testID, style }: ScreenProps) {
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

  // Wrapping only when asked keeps the plain case free of an extra host view,
  // which the layout tests assert on.
  const avoid = (node: React.ReactNode) =>
    keyboardAvoiding
      ? (
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={{ flex: 1 }}
        >
          {node}
        </KeyboardAvoidingView>
      )
      : node

  if (!scroll) {
    return (
      <SafeAreaView className="flex-1 bg-bg" testID={testID} style={style}>
        {avoid(<View style={{ flex: 1, padding }}>{children}</View>)}
      </SafeAreaView>
    )
  }

  return (
    <SafeAreaView className="flex-1 bg-bg" testID={testID} style={style}>
      {avoid(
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
      )}
    </SafeAreaView>
  )
}
