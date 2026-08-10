import { render, screen, fireEvent } from '@testing-library/react-native'
import Chip from '../Chip'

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
    const style = screen.getByTestId('c').props.style
    const flat = Array.isArray(style) ? Object.assign({}, ...style.filter(Boolean)) : style
    expect(flat.minHeight).toBeGreaterThanOrEqual(44)
  })
})
