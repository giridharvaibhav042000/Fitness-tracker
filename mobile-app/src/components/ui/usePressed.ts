import { useState, useMemo } from 'react'
import type { ViewStyle } from 'react-native'
import { INTERACTION } from '../../theme/tokens'

/**
 * Tracks a Pressable's pressed state explicitly.
 *
 * Pressable supports `style={({ pressed }) => …}`, but under NativeWind's JSX
 * transform (`jsxImportSource: "nativewind"`) that callback is dropped on
 * device — and with it the base style, so the control renders with no padding,
 * no minimum tap target and no surface. Jest does not reproduce this, because
 * the callback is never resolved through the native interop layer there.
 *
 * Driving the state from `onPressIn`/`onPressOut` keeps the `style` prop a
 * plain array, which the transform passes through untouched.
 */
export const PRESSED_STYLE: ViewStyle = {
  opacity: INTERACTION.pressedOpacity,
  transform: [{ scale: INTERACTION.pressedScale }],
}

export function usePressed() {
  const [pressed, setPressed] = useState(false)

  const pressHandlers = useMemo(
    () => ({
      onPressIn: () => setPressed(true),
      onPressOut: () => setPressed(false),
    }),
    []
  )

  return { pressed, pressHandlers }
}
