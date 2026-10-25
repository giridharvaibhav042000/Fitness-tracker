import { render, screen, fireEvent } from '@testing-library/react-native'
import Chip from '../Chip'
import { INTERACTION } from '../../../theme/tokens'
import { flattenStyle, pressableStyleOf } from '../../../test-utils/styleHelpers'

describe('Chip', () => {
  it('renders its label', async () => {
    await render(<Chip label="Strength" onPress={() => {}} />)
    expect(screen.getByText('Strength')).toBeTruthy()
  })

  it('fires onPress', async () => {
    const onPress = jest.fn()
    await render(<Chip label="Strength" onPress={onPress} testID="c" />)
    await fireEvent.press(screen.getByTestId('c'))
    expect(onPress).toHaveBeenCalledTimes(1)
  })

  it('reports selection state to screen readers', async () => {
    await render(<Chip label="Strength" selected onPress={() => {}} testID="c" />)
    expect(screen.getByTestId('c').props.accessibilityState).toEqual(
      expect.objectContaining({ selected: true })
    )
  })

  it('reports unselected state to screen readers by default', async () => {
    await render(<Chip label="Strength" onPress={() => {}} testID="c" />)
    expect(screen.getByTestId('c').props.accessibilityState).toEqual(
      expect.objectContaining({ selected: false })
    )
  })

  it('meets the 44px minimum tap target', async () => {
    await render(<Chip label="Strength" onPress={() => {}} testID="c" />)
    const flat = flattenStyle(screen.getByTestId('c').props.style)
    expect(flat.minHeight).toBeGreaterThanOrEqual(44)
  })

  it('dims the pressed state with the shared interaction tokens', async () => {
    const style = await pressableStyleOf(<Chip label="Strength" onPress={() => {}} testID="c" />, 'c')
    const flat = flattenStyle(style, { pressed: true })
    expect(flat.opacity).toBe(INTERACTION.pressedOpacity)
    expect(flat.transform).toEqual([{ scale: INTERACTION.pressedScale }])
  })
})
