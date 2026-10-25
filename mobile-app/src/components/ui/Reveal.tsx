import { useEffect, useRef, useState } from 'react'
import { Animated, AccessibilityInfo, Easing, type StyleProp, type ViewStyle } from 'react-native'

export type RevealProps = {
  children: React.ReactNode
  /** Position in a list. Drives the stagger delay. */
  index?: number
  testID?: string
  style?: StyleProp<ViewStyle>
}

const DURATION = 320
const STAGGER = 45
const MAX_STAGGER_STEPS = 8
const OFFSET = 12

/**
 * Mount-time fade + lift. Only `opacity` and `transform` animate, so the whole
 * thing stays on the native driver and never touches layout.
 *
 * With "Reduce Motion" enabled the content is rendered at its final values and
 * no animation is scheduled at all.
 */
export default function Reveal({ children, index = 0, testID, style }: RevealProps) {
  const [reduceMotion, setReduceMotion] = useState<boolean | null>(null)
  const progress = useRef(new Animated.Value(0)).current

  useEffect(() => {
    let active = true
    AccessibilityInfo.isReduceMotionEnabled()
      .then(enabled => { if (active) setReduceMotion(enabled) })
      .catch(() => { if (active) setReduceMotion(false) })
    return () => { active = false }
  }, [])

  useEffect(() => {
    if (reduceMotion === null) return
    if (reduceMotion) { progress.setValue(1); return }
    const animation = Animated.timing(progress, {
      toValue: 1,
      duration: DURATION,
      delay: Math.min(index, MAX_STAGGER_STEPS) * STAGGER,
      // Decelerating curve: the content arrives rather than snaps.
      easing: Easing.bezier(0.16, 1, 0.3, 1),
      useNativeDriver: true,
    })
    animation.start()
    return () => animation.stop()
  }, [reduceMotion, index, progress])

  return (
    <Animated.View
      testID={testID}
      style={[
        {
          opacity: progress,
          transform: [{
            translateY: progress.interpolate({ inputRange: [0, 1], outputRange: [OFFSET, 0] }),
          }],
        },
        style,
      ]}
    >
      {children}
    </Animated.View>
  )
}
