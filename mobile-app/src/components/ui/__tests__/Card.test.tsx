import { render, screen, fireEvent } from '@testing-library/react-native'
import { Text } from 'react-native'
import Card from '../Card'
import { SURFACES, INTERACTION } from '../../../theme/tokens'
import { flattenStyle, pressableStyleOf } from '../../../test-utils/styleHelpers'

function backgroundOf(testID: string) {
  return flattenStyle(screen.getByTestId(testID).props.style).backgroundColor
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

  it('dims the pressed state with the shared interaction tokens', async () => {
    const style = await pressableStyleOf(<Card testID="c" onPress={() => {}}><Text>x</Text></Card>, 'c')
    const flat = flattenStyle(style, { pressed: true })
    expect(flat.opacity).toBe(INTERACTION.pressedOpacity)
    expect(flat.transform).toEqual([{ scale: INTERACTION.pressedScale }])
  })

  it('applies no pressed feedback when unpressed', async () => {
    await render(<Card testID="c" onPress={() => {}}><Text>x</Text></Card>)
    const flat = flattenStyle(screen.getByTestId('c').props.style)
    expect(flat.opacity).toBeUndefined()
    expect(flat.transform).toBeUndefined()
  })

  it('lets a caller style override the internal surface style', async () => {
    await render(<Card testID="c" style={{ marginTop: 32, backgroundColor: '#123456' }}><Text>x</Text></Card>)
    const flat = flattenStyle(screen.getByTestId('c').props.style)
    expect(flat.marginTop).toBe(32)
    expect(flat.backgroundColor).toBe('#123456')
  })

  it('lets a caller style override the internal style when pressable', async () => {
    await render(<Card testID="c" onPress={() => {}} style={{ marginTop: 32 }}><Text>x</Text></Card>)
    const flat = flattenStyle(screen.getByTestId('c').props.style)
    expect(flat.marginTop).toBe(32)
    expect(flat.backgroundColor).toBe(SURFACES.card)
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
