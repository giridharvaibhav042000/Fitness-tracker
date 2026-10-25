import { render, screen, fireEvent } from '@testing-library/react-native'
import TestRenderer, { act } from 'react-test-renderer'
import { Modal, Text } from 'react-native'
import Sheet from '../Sheet'
import { INTERACTION } from '../../../theme/tokens'
import { flattenStyle, pressableStyleOf } from '../../../test-utils/styleHelpers'

function modalOf(element: React.ReactElement) {
  let rendered: TestRenderer.ReactTestRenderer
  act(() => {
    rendered = TestRenderer.create(element)
  })
  return rendered!.root.findByType(Modal)
}

describe('Sheet', () => {
  // Sheet must not unmount itself when `visible` flips to false — Modal owns
  // mount/unmount and that is what animationType="slide" animates out. So the
  // guarantee under test is the prop Modal receives, not an empty tree.
  it('hands visible=false to the Modal so it can animate out', () => {
    const modal = modalOf(
      <Sheet visible={false} onClose={() => {}} title="Log weight"><Text>body</Text></Sheet>
    )
    expect(modal.props.visible).toBe(false)
  })

  it('hands visible=true to the Modal when open', () => {
    const modal = modalOf(
      <Sheet visible onClose={() => {}} title="Log weight"><Text>body</Text></Sheet>
    )
    expect(modal.props.visible).toBe(true)
  })

  it('keeps the slide animation and transparency on the Modal', () => {
    const modal = modalOf(
      <Sheet visible onClose={() => {}} title="Log weight"><Text>body</Text></Sheet>
    )
    expect(modal.props.animationType).toBe('slide')
    expect(modal.props.transparent).toBe(true)
  })

  it('routes the hardware back request to onClose', () => {
    const onClose = jest.fn()
    const modal = modalOf(
      <Sheet visible onClose={onClose} title="Log weight"><Text>body</Text></Sheet>
    )
    modal.props.onRequestClose()
    expect(onClose).toHaveBeenCalledTimes(1)
  })

  it('renders title and children when visible', async () => {
    await render(<Sheet visible onClose={() => {}} title="Log weight"><Text>body</Text></Sheet>)
    expect(screen.getByText('Log weight')).toBeTruthy()
    expect(screen.getByText('body')).toBeTruthy()
  })

  it('fires onClose from the close control', async () => {
    const onClose = jest.fn()
    await render(<Sheet visible onClose={onClose} title="Log weight" testID="s"><Text>body</Text></Sheet>)
    await fireEvent.press(screen.getByTestId('s-close'))
    expect(onClose).toHaveBeenCalledTimes(1)
  })

  it('labels the icon-only close control', async () => {
    await render(<Sheet visible onClose={() => {}} title="Log weight" testID="s"><Text>body</Text></Sheet>)
    expect(screen.getByTestId('s-close').props.accessibilityLabel).toBe('Close')
  })

  it('meets the 44px minimum tap target on the close control', async () => {
    await render(<Sheet visible onClose={() => {}} title="Log weight" testID="s"><Text>body</Text></Sheet>)
    const flat = flattenStyle(screen.getByTestId('s-close').props.style)
    expect(flat.minHeight).toBeGreaterThanOrEqual(44)
    expect(flat.minWidth).toBeGreaterThanOrEqual(44)
  })

  it('extends the close control tap target with the shared hit slop', async () => {
    await render(<Sheet visible onClose={() => {}} title="Log weight" testID="s"><Text>body</Text></Sheet>)
    expect(screen.getByTestId('s-close').props.hitSlop).toBe(INTERACTION.hitSlop)
  })

  it('dims the pressed close control with the shared interaction tokens', async () => {
    const style = await pressableStyleOf(
      <Sheet visible onClose={() => {}} title="Log weight" testID="s"><Text>body</Text></Sheet>,
      's-close'
    )
    const flat = flattenStyle(style, { pressed: true })
    expect(flat.opacity).toBe(INTERACTION.pressedOpacity)
    expect(flat.transform).toEqual([{ scale: INTERACTION.pressedScale }])
  })

  it('lets a caller style override the internal panel style', async () => {
    await render(
      <Sheet visible onClose={() => {}} title="Log weight" testID="s" style={{ padding: 4, marginTop: 32 }}>
        <Text>body</Text>
      </Sheet>
    )
    const flat = flattenStyle(screen.getByTestId('s').props.style)
    expect(flat.padding).toBe(4)
    expect(flat.marginTop).toBe(32)
  })
})
