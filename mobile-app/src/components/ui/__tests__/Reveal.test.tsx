import { AccessibilityInfo, Animated, Text } from 'react-native'
import { render, screen, waitFor } from '@testing-library/react-native'
import Reveal from '../Reveal'

describe('Reveal', () => {
  afterEach(() => jest.restoreAllMocks())

  function mockReduceMotion(enabled: boolean) {
    return jest.spyOn(AccessibilityInfo, 'isReduceMotionEnabled').mockResolvedValue(enabled)
  }

  it('renders its children', async () => {
    mockReduceMotion(false)
    await render(<Reveal><Text>Streak</Text></Reveal>)
    expect(screen.getByText('Streak')).toBeTruthy()
  })

  it('asks the OS whether motion should be reduced', async () => {
    const spy = mockReduceMotion(false)
    await render(<Reveal><Text>Streak</Text></Reveal>)
    await waitFor(() => expect(spy).toHaveBeenCalled())
  })

  it('starts the entrance without waiting on the reduce-motion query', async () => {
    // The query gated the first frame before, so a hung promise left content
    // at opacity 0 indefinitely. The animation must be scheduled regardless.
    jest
      .spyOn(AccessibilityInfo, 'isReduceMotionEnabled')
      .mockReturnValue(new Promise(() => {}) as Promise<boolean>)
    const timing = jest.spyOn(Animated, 'timing')

    await render(<Reveal testID="r"><Text>Streak</Text></Reveal>)

    expect(timing).toHaveBeenCalled()
    expect((timing.mock.calls[0][1] as any).toValue).toBe(1)
    expect(screen.getByText('Streak')).toBeTruthy()
  })

  it('survives a rejected reduce-motion query', async () => {
    jest
      .spyOn(AccessibilityInfo, 'isReduceMotionEnabled')
      .mockRejectedValue(new Error('unavailable'))
    await render(<Reveal testID="r"><Text>Streak</Text></Reveal>)
    await waitFor(() => expect(screen.getByTestId('r')).toBeTruthy())
    expect(screen.getByText('Streak')).toBeTruthy()
  })

  it('snaps to final values when reduce motion is on', async () => {
    mockReduceMotion(true)
    const setValue = jest.spyOn(Animated.Value.prototype, 'setValue')
    await render(<Reveal testID="r"><Text>Streak</Text></Reveal>)
    await waitFor(() => expect(setValue).toHaveBeenCalledWith(1))
  })

  it('applies the caller style alongside the animated one', async () => {
    mockReduceMotion(true)
    await render(<Reveal testID="r" style={{ marginBottom: 12 }}><Text>Streak</Text></Reveal>)
    await waitFor(() => {
      expect(screen.getByTestId('r').props.style.marginBottom).toBe(12)
    })
  })

  it('caps the stagger so long lists do not trickle in', async () => {
    mockReduceMotion(false)
    const timing = jest.spyOn(Animated, 'timing')
    // A day screen can hold a dozen exercises; the last must not wait on a
    // delay proportional to its index.
    await render(<Reveal testID="r" index={40}><Text>Last</Text></Reveal>)
    const { delay, duration } = timing.mock.calls[0][1] as any
    expect(delay).toBeLessThanOrEqual(200)
    expect(delay + duration).toBeLessThan(600)
  })
})
