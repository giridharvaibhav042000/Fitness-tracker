import type { ReactElement } from 'react'
import TestRenderer, { act } from 'react-test-renderer'

/** The slice of Pressable's state-callback argument these tests vary. */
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
 * for the object and array forms.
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
 * Returns a `Pressable`'s raw `style` prop — the `({ pressed }) => …` function itself.
 *
 * RNTL's queries return the *host* element, whose style Pressable has already
 * resolved at `pressed: false`, so the pressed branch is unreachable from there.
 * Rendering through react-test-renderer reaches the composite element instead.
 * Pass the result to `flattenStyle(style, { pressed: true })`.
 */
export function pressableStyleOf(element: ReactElement, testID?: string): unknown {
  let rendered!: TestRenderer.ReactTestRenderer
  act(() => {
    rendered = TestRenderer.create(element)
  })
  // Match on the callback style itself rather than on the Pressable type: RN wraps
  // Pressable in memo/forwardRef, so findAllByType(Pressable) matches nothing. Only
  // the composite element carries the function — the host View below it is resolved.
  const matches = rendered.root.findAll(
    node =>
      typeof node.props?.style === 'function' &&
      (testID === undefined || node.props.testID === testID),
    { deep: true }
  )
  if (matches.length === 0) {
    throw new Error(`No pressable with a callback style found${testID ? ` for testID "${testID}"` : ''}`)
  }
  return matches[0].props.style
}
