import type { ReactElement } from 'react'
import { render, fireEvent } from '@testing-library/react-native'

/** The slice of Pressable's state-callback argument these tests used to vary. */
export type PressedState = { pressed: boolean }

/**
 * Flattens a RN `style` prop into a single object for assertion.
 *
 * Handles all three shapes a primitive can hand back:
 *   - a plain style object
 *   - an array of style objects, nested to any depth, with `null`/`undefined` holes
 *   - the `({ pressed }) => …` callback form Pressable accepts
 *
 * `state` selects which branch of the callback form to resolve; it is ignored
 * for the object and array forms, which is what the primitives now produce.
 */
export function flattenStyle(
  styleProp: unknown,
  state: PressedState = { pressed: false }
): Record<string, unknown> {
  const resolved = typeof styleProp === 'function' ? styleProp(state) : styleProp
  return flattenResolved(resolved)
}

function flattenResolved(resolved: unknown): Record<string, unknown> {
  if (Array.isArray(resolved)) {
    return Object.assign({}, ...resolved.filter(Boolean).map(flattenResolved))
  }
  return (resolved ?? {}) as Record<string, unknown>
}

/**
 * Renders `element`, puts the pressable into its pressed state, and returns the
 * resulting `style` prop.
 *
 * The primitives drive pressed state from `onPressIn`/`onPressOut` rather than
 * Pressable's `style={({ pressed }) => …}` callback, because NativeWind's JSX
 * transform drops that callback on device along with the base style. So the
 * pressed branch is reached by firing the event, not by calling a function.
 *
 * A disabled pressable ignores `pressIn`, which is what the disabled-state
 * tests assert on. Pass the result to `flattenStyle`.
 */
export async function pressableStyleOf(element: ReactElement, testID: string): Promise<unknown> {
  const { getByTestId } = await render(element)
  await fireEvent(getByTestId(testID), 'pressIn')
  // Re-query: the press re-renders the component, and the node captured before
  // the event still carries the unpressed props.
  return getByTestId(testID).props.style
}
