import { render, screen, fireEvent } from '@testing-library/react-native'
import TextField from '../TextField'
import { SURFACES, BORDER, TEXT, BRAND } from '../../../theme/tokens'
import { flattenStyle } from '../../../test-utils/styleHelpers'

describe('TextField', () => {
  it('renders the current value', async () => {
    await render(<TextField value="90" onChangeText={() => {}} testID="f" />)
    expect(screen.getByTestId('f').props.value).toBe('90')
  })

  it('reports edits', async () => {
    const onChangeText = jest.fn()
    await render(<TextField value="" onChangeText={onChangeText} testID="f" />)
    await fireEvent.changeText(screen.getByTestId('f'), '42')
    expect(onChangeText).toHaveBeenCalledWith('42')
  })

  it('renders the visible label', async () => {
    await render(<TextField value="" onChangeText={() => {}} label="Reps" testID="f" />)
    expect(screen.getByText('Reps')).toBeTruthy()
  })

  it('names itself for screen readers from the label', async () => {
    await render(<TextField value="" onChangeText={() => {}} label="Reps" placeholder="0" testID="f" />)
    expect(screen.getByTestId('f').props.accessibilityLabel).toBe('Reps')
  })

  it('falls back to the placeholder as its accessible name', async () => {
    await render(<TextField value="" onChangeText={() => {}} placeholder="Meal name" testID="f" />)
    expect(screen.getByTestId('f').props.accessibilityLabel).toBe('Meal name')
  })

  it('uses token colours for placeholder, selection and text', async () => {
    await render(<TextField value="" onChangeText={() => {}} placeholder="0" testID="f" />)
    const node = screen.getByTestId('f')
    expect(node.props.placeholderTextColor).toBe(TEXT.muted)
    expect(node.props.selectionColor).toBe(BRAND.primary)
    expect(flattenStyle(node.props.style).color).toBe(TEXT.primary)
  })

  it('meets the 44px minimum tap target and uses the token border', async () => {
    await render(<TextField value="" onChangeText={() => {}} testID="f" />)
    const flat = flattenStyle(screen.getByTestId('f').props.style)
    expect(flat.minHeight).toBeGreaterThanOrEqual(44)
    expect(flat.borderColor).toBe(BORDER)
  })

  it('switches surface by the surface prop', async () => {
    await render(
      <>
        <TextField value="" onChangeText={() => {}} testID="a" surface="surface" />
        <TextField value="" onChangeText={() => {}} testID="b" surface="card" />
      </>
    )
    expect(flattenStyle(screen.getByTestId('a').props.style).backgroundColor).toBe(SURFACES.surface)
    expect(flattenStyle(screen.getByTestId('b').props.style).backgroundColor).toBe(SURFACES.card)
  })

  it('top-aligns multiline text so long entries do not start centred', async () => {
    await render(<TextField value="" onChangeText={() => {}} multiline testID="f" />)
    expect(flattenStyle(screen.getByTestId('f').props.style).textAlignVertical).toBe('top')
  })

  it('centres the text when asked', async () => {
    await render(<TextField value="" onChangeText={() => {}} align="center" testID="f" />)
    expect(flattenStyle(screen.getByTestId('f').props.style).textAlign).toBe('center')
  })
})
