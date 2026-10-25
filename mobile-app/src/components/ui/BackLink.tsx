import { Pressable, Text } from 'react-native'
import { router } from 'expo-router'
import { SPACING, INTERACTION } from '../../theme/tokens'

export type BackLinkProps = {
  label?: string
  onPress?: () => void
  testID?: string
}

export default function BackLink({ label = 'Back', onPress, testID }: BackLinkProps) {
  return (
    <Pressable
      testID={testID}
      onPress={onPress ?? (() => router.back())}
      accessibilityRole="button"
      accessibilityLabel={label}
      hitSlop={INTERACTION.hitSlop}
      style={({ pressed }) => [
        {
          minHeight: 44,
          alignSelf: 'flex-start',
          justifyContent: 'center',
          paddingRight: SPACING.lg,
        },
        pressed
          ? { opacity: INTERACTION.pressedOpacity, transform: [{ scale: INTERACTION.pressedScale }] }
          : null,
      ]}
    >
      <Text className="text-soft font-body">{`\u2190 ${label}`}</Text>
    </Pressable>
  )
}
