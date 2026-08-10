import { View, Text, Pressable } from 'react-native'
import { SPACING } from '../../theme/tokens'

type Props = {
  title: string
  actionLabel?: string
  onAction?: () => void
  testID?: string
}

export default function SectionHeader({ title, actionLabel, onAction, testID }: Props) {
  return (
    <View
      testID={testID}
      style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: SPACING.sm }}
    >
      <Text className="text-soft font-body text-xs uppercase" style={{ letterSpacing: 1 }}>{title}</Text>
      {actionLabel && onAction ? (
        <Pressable
          testID={testID ? `${testID}-action` : undefined}
          onPress={onAction}
          accessibilityRole="button"
          hitSlop={SPACING.md}
          style={{ minHeight: 44, justifyContent: 'center' }}
        >
          <Text className="text-primary font-body text-xs">{actionLabel}</Text>
        </Pressable>
      ) : null}
    </View>
  )
}
