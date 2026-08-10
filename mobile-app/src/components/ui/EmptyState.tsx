import { View, Text, type StyleProp, type ViewStyle } from 'react-native'
import Button from './Button'
import { SPACING } from '../../theme/tokens'

export type EmptyStateProps = {
  icon: string
  message: string
  actionLabel?: string
  onAction?: () => void
  testID?: string
  style?: StyleProp<ViewStyle>
}

export default function EmptyState({ icon, message, actionLabel, onAction, testID, style }: EmptyStateProps) {
  return (
    <View testID={testID} style={[{ alignItems: 'center', paddingVertical: SPACING.xl * 2 }, style]}>
      <Text
        testID={testID ? `${testID}-icon` : undefined}
        accessibilityElementsHidden
        importantForAccessibility="no-hide-descendants"
        style={{ fontSize: 40, marginBottom: SPACING.md }}
      >
        {icon}
      </Text>
      <Text className="text-soft font-body text-sm" style={{ textAlign: 'center', marginBottom: SPACING.lg }}>
        {message}
      </Text>
      {actionLabel && onAction ? (
        <Button label={actionLabel} onPress={onAction} variant="secondary" testID={testID ? `${testID}-action` : undefined} />
      ) : null}
    </View>
  )
}
