import { render, screen, fireEvent } from '@testing-library/react-native'
import Button from '../Button'
import { BRAND, SURFACES, TEXT, INTERACTION } from '../../../theme/tokens'
import { flattenStyle, pressableStyleOf } from '../../../test-utils/styleHelpers'

describe('Button', () => {
  it('renders its label', async () => {
    await render(<Button label="Log weight" onPress={() => {}} />)
    expect(screen.getByText('Log weight')).toBeTruthy()
  })

  it('fires onPress', async () => {
    const onPress = jest.fn()
    await render(<Button label="Save" onPress={onPress} testID="b" />)
    await fireEvent.press(screen.getByTestId('b'))
    expect(onPress).toHaveBeenCalledTimes(1)
  })

  it('does not fire onPress when disabled', async () => {
    const onPress = jest.fn()
    await render(<Button label="Save" onPress={onPress} disabled testID="b" />)
    await fireEvent.press(screen.getByTestId('b'))
    expect(onPress).not.toHaveBeenCalled()
  })

  it('reports disabled state to screen readers', async () => {
    await render(<Button label="Save" onPress={() => {}} disabled testID="b" />)
    expect(screen.getByTestId('b').props.accessibilityState).toEqual(
      expect.objectContaining({ disabled: true })
    )
  })

  it('meets the 44px minimum tap target', async () => {
    await render(<Button label="Save" onPress={() => {}} testID="b" />)
    const flat = flattenStyle(screen.getByTestId('b').props.style)
    expect(flat.minHeight).toBeGreaterThanOrEqual(44)
  })

  it('renders the primary variant with brand background and surface-coloured label', async () => {
    await render(<Button label="Save" onPress={() => {}} variant="primary" testID="b" />)
    const flat = flattenStyle(screen.getByTestId('b').props.style)
    expect(flat.backgroundColor).toBe(BRAND.primary)
    expect(flat.borderColor).toBe(BRAND.primary)
    expect(screen.getByText('Save').props.style).toEqual(
      expect.objectContaining({ color: SURFACES.bg })
    )
  })

  it('renders the secondary variant with transparent background and brand-coloured label', async () => {
    await render(<Button label="Save" onPress={() => {}} variant="secondary" testID="b" />)
    const flat = flattenStyle(screen.getByTestId('b').props.style)
    expect(flat.backgroundColor).toBe('transparent')
    expect(flat.borderColor).toBe(BRAND.primary)
    expect(screen.getByText('Save').props.style).toEqual(
      expect.objectContaining({ color: BRAND.primary })
    )
  })

  it('renders the ghost variant with transparent background/border and soft-coloured label', async () => {
    await render(<Button label="Save" onPress={() => {}} variant="ghost" testID="b" />)
    const flat = flattenStyle(screen.getByTestId('b').props.style)
    expect(flat.backgroundColor).toBe('transparent')
    expect(flat.borderColor).toBe('transparent')
    expect(screen.getByText('Save').props.style).toEqual(
      expect.objectContaining({ color: TEXT.soft })
    )
  })

  it('dims the pressed state with the shared interaction tokens', async () => {
    const style = await pressableStyleOf(<Button label="Save" onPress={() => {}} testID="b" />, 'b')
    const flat = flattenStyle(style, { pressed: true })
    expect(flat.opacity).toBe(INTERACTION.pressedOpacity)
    expect(flat.transform).toEqual([{ scale: INTERACTION.pressedScale }])
  })

  it('does not apply pressed feedback while disabled', async () => {
    const style = await pressableStyleOf(<Button label="Save" onPress={() => {}} disabled testID="b" />, 'b')
    const flat = flattenStyle(style, { pressed: true })
    expect(flat.opacity).toBe(INTERACTION.disabledOpacity)
    expect(flat.transform).toBeUndefined()
  })

  it('distinguishes all three variants from one another', async () => {
    await render(
      <>
        <Button label="A" onPress={() => {}} variant="primary" testID="a" />
        <Button label="B" onPress={() => {}} variant="secondary" testID="c" />
        <Button label="C" onPress={() => {}} variant="ghost" testID="d" />
      </>
    )
    const primary = flattenStyle(screen.getByTestId('a').props.style)
    const secondary = flattenStyle(screen.getByTestId('c').props.style)
    const ghost = flattenStyle(screen.getByTestId('d').props.style)
    expect(primary.backgroundColor).not.toBe(secondary.backgroundColor)
    expect(secondary.borderColor).not.toBe(ghost.borderColor)
    expect(primary.borderColor).not.toBe(ghost.borderColor)
  })
})
