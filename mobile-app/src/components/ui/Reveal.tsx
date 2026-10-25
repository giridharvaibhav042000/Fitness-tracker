import { useEffect, useRef } from 'react'
import { Animated, AccessibilityInfo, Easing, type StyleProp, type ViewStyle } from 'react-native'

export type RevealProps = {
  children: React.ReactNode
  /** Position in a list. Drives the stagger delay. */
  index?: number
  testID?: string
  style?: StyleProp<ViewStyle>
}

const DURATION = 260
const STAGGER = 35
/** Caps the trickle on long lists: a 12-item day would otherwise take ~1s. */
const MAX_STAGGER_STEPS = 4
const OFFSET = 10

/**
 * Mount-time fade and lift. Only `opacity` and `transform` animate, so it stays
 * on the native driver and never touches layout.
 *
 * The animation starts immediately rather than waiting on
 * `isReduceMotionEnabled()`. That query is asynchronous and can be slow, and
 * gating the first frame on it meant content sat at `opacity: 0` until it
 * resolved — invisible for as long as the OS took to answer, and indefinitely
 * if it never did. Reduce-motion instead snaps to the final values as soon as
 * it reports back, which is sooner than the animation finishes in practice.
 */
export default function Reveal({ children, index = 0, testID, style }: RevealProps) {
  const progress = useRef(new Animated.Value(0)).current

  useEffect(() => {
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
  }, [index, progress])

  useEffect(() => {
    let active = true
    AccessibilityInfo.isReduceMotionEnabled()
      .then(enabled => {
        if (active && enabled) progress.setValue(1)
      })
      .catch(() => {})
    return () => { active = false }
  }, [progress])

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
