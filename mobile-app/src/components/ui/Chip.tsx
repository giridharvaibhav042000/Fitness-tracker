import { Pressable, Text } from 'react-native'
import { BRAND, SPACING, BORDER, SURFACES, INTERACTION } from '../../theme/tokens'

export type ChipProps = {
  label: string
  selected?: boolean
  onPress: () => void
  testID?: string
}

export default function Chip({ label, selected = false, onPress, testID }: ChipProps) {
  return (
    <Pressable
      testID={testID}
      onPress={onPress}
      accessibilityRole="button"
      accessibilityState={{ selected }}
      style={({ pressed }) => [
        {
          minHeight: 44,
          justifyContent: 'center',
          paddingHorizontal: SPACING.lg,
          borderRadius: 999,
          borderWidth: 1,
          borderColor: selected ? BRAND.primary : BORDER,
          backgroundColor: selected ? BRAND.primary : 'transparent',
        },
        pressed
          ? { opacity: INTERACTION.pressedOpacity, transform: [{ scale: INTERACTION.pressedScale }] }
          : null,
      ]}
    >
      <Text
        className={selected ? 'font-display text-sm' : 'text-soft font-body text-sm'}
        style={selected ? { color: SURFACES.bg } : undefined}
      >
        {label}
      </Text>
    </Pressable>
  )
}
