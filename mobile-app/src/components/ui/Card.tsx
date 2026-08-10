import { View, Pressable, type ViewStyle } from 'react-native'
import { SURFACES, SPACING, BORDER, ELEVATION } from '../../theme/tokens'

type Elevation = 'flat' | 'default' | 'elevated'

type Props = {
  children: React.ReactNode
  elevation?: Elevation
  onPress?: () => void
  testID?: string
  accessible?: boolean
  accessibilityLabel?: string
}

const SURFACE_BY_ELEVATION: Record<Elevation, string> = {
  flat: SURFACES.surface,
  default: SURFACES.card,
  elevated: SURFACES.cardElevated,
}

function styleFor(elevation: Elevation): ViewStyle {
  const base: ViewStyle = {
    backgroundColor: SURFACE_BY_ELEVATION[elevation],
    borderRadius: 12,
    borderWidth: 1,
    borderColor: BORDER,
    padding: SPACING.lg,
  }
  if (elevation !== 'elevated') return base
  return {
    ...base,
    borderTopColor: ELEVATION.overlay,
    shadowColor: ELEVATION.shadow,
    shadowOpacity: 0.3,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 4 },
    elevation: 4,
  }
}

export default function Card({
  children,
  elevation = 'default',
  onPress,
  testID,
  accessible,
  accessibilityLabel,
}: Props) {
  const style = styleFor(elevation)

  if (!onPress) {
    return (
      <View style={style} testID={testID} accessible={accessible} accessibilityLabel={accessibilityLabel}>
        {children}
      </View>
    )
  }

  return (
    <Pressable
      testID={testID}
      onPress={onPress}
      accessibilityRole="button"
      accessible={accessible}
      accessibilityLabel={accessibilityLabel}
      style={({ pressed }) => [style, pressed && { opacity: 0.7, transform: [{ scale: 0.99 }] }]}
    >
      {children}
    </Pressable>
  )
}
