import { Pressable, Text } from 'react-native'
import { router } from 'expo-router'
import { SPACING, INTERACTION } from '../../theme/tokens'
import { usePressed, PRESSED_STYLE } from './usePressed'

export type BackLinkProps = {
  label?: string
  onPress?: () => void
  testID?: string
}

export default function BackLink({ label = 'Back', onPress, testID }: BackLinkProps) {
  const { pressed, pressHandlers } = usePressed()

  return (
    <Pressable
      testID={testID}
      onPress={onPress ?? (() => router.back())}
      {...pressHandlers}
      accessibilityRole="button"
      accessibilityLabel={label}
      hitSlop={INTERACTION.hitSlop}
      style={[
        {
          minHeight: 44,
          alignSelf: 'flex-start',
          justifyContent: 'center',
          paddingRight: SPACING.lg,
        },
        pressed ? PRESSED_STYLE : null,
      ]}
    >
      <Text className="text-soft font-body">{`← ${label}`}</Text>
    </Pressable>
  )
}
