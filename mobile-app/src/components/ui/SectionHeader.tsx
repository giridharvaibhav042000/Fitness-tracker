import { View, Text, Pressable } from 'react-native'
import { SPACING, INTERACTION } from '../../theme/tokens'

export type SectionHeaderProps = {
  title: string
  actionLabel?: string
  onAction?: () => void
  testID?: string
}

export default function SectionHeader({ title, actionLabel, onAction, testID }: SectionHeaderProps) {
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
          hitSlop={INTERACTION.hitSlop}
          style={({ pressed }) => [
            { minHeight: 44, justifyContent: 'center' },
            pressed
              ? { opacity: INTERACTION.pressedOpacity, transform: [{ scale: INTERACTION.pressedScale }] }
              : null,
          ]}
        >
          <Text className="text-primary font-body text-xs">{actionLabel}</Text>
        </Pressable>
      ) : null}
    </View>
  )
}
