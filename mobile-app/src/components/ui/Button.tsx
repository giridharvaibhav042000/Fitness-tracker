import { Pressable, Text, type ViewStyle } from 'react-native'
import { BRAND, SPACING, SURFACES, TEXT, STATUS, INTERACTION } from '../../theme/tokens'
import { usePressed, PRESSED_STYLE } from './usePressed'

type Variant = 'primary' | 'secondary' | 'ghost' | 'danger'

export type ButtonProps = {
  label: string
  onPress: () => void
  variant?: Variant
  disabled?: boolean
  testID?: string
}

const CONTAINER: Record<Variant, ViewStyle> = {
  primary:   { backgroundColor: BRAND.primary, borderColor: BRAND.primary, borderWidth: 1 },
  secondary: { backgroundColor: 'transparent', borderColor: BRAND.primary, borderWidth: 1 },
  ghost:     { backgroundColor: 'transparent', borderColor: 'transparent', borderWidth: 1 },
  danger:    { backgroundColor: 'transparent', borderColor: STATUS.bad, borderWidth: 1 },
}

const LABEL_COLOR: Record<Variant, string> = {
  primary: SURFACES.bg,
  secondary: BRAND.primary,
  ghost: TEXT.soft,
  danger: STATUS.bad,
}

export default function Button({ label, onPress, variant = 'primary', disabled = false, testID }: ButtonProps) {
  const { pressed, pressHandlers } = usePressed()

  return (
    <Pressable
      testID={testID}
      onPress={onPress}
      {...pressHandlers}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      style={[
        {
          minHeight: 44,
          alignItems: 'center',
          justifyContent: 'center',
          paddingHorizontal: SPACING.lg,
          borderRadius: 12,
          opacity: disabled ? INTERACTION.disabledOpacity : 1,
        },
        CONTAINER[variant],
        pressed && !disabled ? PRESSED_STYLE : null,
      ]}
    >
      <Text className="font-display text-base" style={{ color: LABEL_COLOR[variant] }}>{label}</Text>
    </Pressable>
  )
}
