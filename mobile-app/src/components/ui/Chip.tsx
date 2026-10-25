import { Pressable, Text } from 'react-native'
import { BRAND, SPACING, BORDER, SURFACES } from '../../theme/tokens'
import { usePressed, PRESSED_STYLE } from './usePressed'

export type ChipProps = {
  label: string
  selected?: boolean
  onPress: () => void
  testID?: string
}

export default function Chip({ label, selected = false, onPress, testID }: ChipProps) {
  const { pressed, pressHandlers } = usePressed()

  return (
    <Pressable
      testID={testID}
      onPress={onPress}
      {...pressHandlers}
      accessibilityRole="button"
      accessibilityState={{ selected }}
      style={[
        {
          minHeight: 44,
          justifyContent: 'center',
          paddingHorizontal: SPACING.lg,
          borderRadius: 999,
          borderWidth: 1,
          borderColor: selected ? BRAND.primary : BORDER,
          backgroundColor: selected ? BRAND.primary : 'transparent',
        },
        pressed ? PRESSED_STYLE : null,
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
