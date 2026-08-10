import { render, screen, fireEvent } from '@testing-library/react-native'
import { Text } from 'react-native'
import Card from '../Card'
import { SURFACES } from '../../../theme/tokens'

function backgroundOf(testID: string) {
  const style = screen.getByTestId(testID).props.style
  return (Array.isArray(style) ? Object.assign({}, ...style.filter(Boolean)) : style).backgroundColor
}

describe('Card', () => {
  it('renders its children', async () => {
    await render(<Card><Text>content</Text></Card>)
    expect(screen.getByText('content')).toBeTruthy()
  })

  it('uses the card surface by default', async () => {
    await render(<Card testID="c"><Text>x</Text></Card>)
    expect(backgroundOf('c')).toBe(SURFACES.card)
  })

  it('uses the surface background when elevation is flat', async () => {
    await render(<Card testID="c" elevation="flat"><Text>x</Text></Card>)
    expect(backgroundOf('c')).toBe(SURFACES.surface)
  })

  it('uses the elevated surface when elevation is elevated', async () => {
    await render(<Card testID="c" elevation="elevated"><Text>x</Text></Card>)
    expect(backgroundOf('c')).toBe(SURFACES.cardElevated)
  })

  it('is a button and fires onPress when pressable', async () => {
    const onPress = jest.fn()
    await render(<Card testID="c" onPress={onPress}><Text>x</Text></Card>)
    expect(screen.getByTestId('c').props.accessibilityRole).toBe('button')
    await fireEvent.press(screen.getByTestId('c'))
    expect(onPress).toHaveBeenCalledTimes(1)
  })

  it('is not a button when not pressable', async () => {
    await render(<Card testID="c"><Text>x</Text></Card>)
    expect(screen.getByTestId('c').props.accessibilityRole).toBeUndefined()
  })

  it('threads accessible and accessibilityLabel onto the root', async () => {
    await render(
      <Card testID="c" accessible accessibilityLabel="A label">
        <Text>x</Text>
      </Card>
    )
    expect(screen.getByTestId('c').props.accessible).toBe(true)
    expect(screen.getByTestId('c').props.accessibilityLabel).toBe('A label')
  })
})
