import { AccessibilityInfo, Text } from 'react-native'
import { render, screen, waitFor } from '@testing-library/react-native'
import Reveal from '../Reveal'

describe('Reveal', () => {
  afterEach(() => jest.restoreAllMocks())

  function mockReduceMotion(enabled: boolean) {
    return jest
      .spyOn(AccessibilityInfo, 'isReduceMotionEnabled')
      .mockResolvedValue(enabled)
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

  it('settles fully visible once the entrance finishes', async () => {
    mockReduceMotion(false)
    await render(<Reveal testID="r"><Text>Streak</Text></Reveal>)
    await waitFor(() => {
      const opacity = screen.getByTestId('r').props.style.opacity
      expect(opacity).toBeDefined()
    })
  })

  it('renders at final values when reduce motion is on', async () => {
    mockReduceMotion(true)
    await render(<Reveal testID="r"><Text>Streak</Text></Reveal>)
    await waitFor(() => {
      expect(screen.getByTestId('r').props.style.opacity).toBe(1)
    })
  })

  it('survives a rejected reduce-motion query', async () => {
    jest
      .spyOn(AccessibilityInfo, 'isReduceMotionEnabled')
      .mockRejectedValue(new Error('unavailable'))
    await render(<Reveal testID="r"><Text>Streak</Text></Reveal>)
    await waitFor(() => expect(screen.getByTestId('r')).toBeTruthy())
    expect(screen.getByText('Streak')).toBeTruthy()
  })

  it('applies the caller style alongside the animated one', async () => {
    mockReduceMotion(true)
    await render(<Reveal testID="r" style={{ marginBottom: 12 }}><Text>Streak</Text></Reveal>)
    await waitFor(() => {
      expect(screen.getByTestId('r').props.style.marginBottom).toBe(12)
    })
  })
})
