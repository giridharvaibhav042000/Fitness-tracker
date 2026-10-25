import { render, screen, fireEvent } from '@testing-library/react-native'
import BackLink from '../BackLink'
import { INTERACTION } from '../../../theme/tokens'
import { flattenStyle, pressableStyleOf } from '../../../test-utils/styleHelpers'

// `mock`-prefixed so the jest.mock factory may close over it.
const mockBack = jest.fn()
jest.mock('expo-router', () => ({ router: { back: () => mockBack() } }))

describe('BackLink', () => {
  beforeEach(() => mockBack.mockClear())

  it('renders the default label with a leading arrow', async () => {
    await render(<BackLink />)
    expect(screen.getByText('← Back')).toBeTruthy()
  })

  it('renders a custom label', async () => {
    await render(<BackLink label="Workout" />)
    expect(screen.getByText('← Workout')).toBeTruthy()
  })

  it('falls back to router.back when no handler is given', async () => {
    await render(<BackLink testID="b" />)
    await fireEvent.press(screen.getByTestId('b'))
    expect(mockBack).toHaveBeenCalledTimes(1)
  })

  it('prefers an explicit onPress over router.back', async () => {
    const onPress = jest.fn()
    await render(<BackLink onPress={onPress} testID="b" />)
    await fireEvent.press(screen.getByTestId('b'))
    expect(onPress).toHaveBeenCalledTimes(1)
    expect(mockBack).not.toHaveBeenCalled()
  })

  it('names itself for screen readers without the arrow glyph', async () => {
    await render(<BackLink testID="b" />)
    const node = screen.getByTestId('b')
    expect(node.props.accessibilityLabel).toBe('Back')
    expect(node.props.accessibilityRole).toBe('button')
  })

  it('meets the 44px minimum tap target', async () => {
    await render(<BackLink testID="b" />)
    const flat = flattenStyle(screen.getByTestId('b').props.style)
    expect(flat.minHeight).toBeGreaterThanOrEqual(44)
  })

  it('dims the pressed state with the shared interaction tokens', async () => {
    const style = await pressableStyleOf(<BackLink testID="b" />, 'b')
    const flat = flattenStyle(style, { pressed: true })
    expect(flat.opacity).toBe(INTERACTION.pressedOpacity)
    expect(flat.transform).toEqual([{ scale: INTERACTION.pressedScale }])
  })
})
