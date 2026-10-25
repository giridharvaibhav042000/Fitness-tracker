import { render, screen, fireEvent } from '@testing-library/react-native'
import SectionHeader from '../SectionHeader'
import { INTERACTION } from '../../../theme/tokens'
import { flattenStyle, pressableStyleOf } from '../../../test-utils/styleHelpers'

describe('SectionHeader', () => {
  it('renders the title', async () => {
    await render(<SectionHeader title="Personal Records" />)
    expect(screen.getByText('Personal Records')).toBeTruthy()
  })

  it('renders no action when none is given', async () => {
    await render(<SectionHeader title="Meals" testID="h" />)
    expect(screen.queryByTestId('h-action')).toBeNull()
  })

  it('renders the action label when an action is given', async () => {
    await render(<SectionHeader title="Meals" actionLabel="Add" onAction={() => {}} testID="h" />)
    expect(screen.getByText('Add')).toBeTruthy()
  })

  it('fires onAction when the action is pressed', async () => {
    const onAction = jest.fn()
    await render(<SectionHeader title="Meals" actionLabel="Add" onAction={onAction} testID="h" />)
    await fireEvent.press(screen.getByTestId('h-action'))
    expect(onAction).toHaveBeenCalledTimes(1)
  })

  it('meets the 44px minimum tap target on the action', async () => {
    await render(<SectionHeader title="Meals" actionLabel="Add" onAction={() => {}} testID="h" />)
    const flat = flattenStyle(screen.getByTestId('h-action').props.style)
    expect(flat.minHeight).toBeGreaterThanOrEqual(44)
  })

  it('extends the action tap target with the shared hit slop', async () => {
    await render(<SectionHeader title="Meals" actionLabel="Add" onAction={() => {}} testID="h" />)
    expect(screen.getByTestId('h-action').props.hitSlop).toBe(INTERACTION.hitSlop)
  })

  it('dims the pressed action with the shared interaction tokens', async () => {
    const style = await pressableStyleOf(
      <SectionHeader title="Meals" actionLabel="Add" onAction={() => {}} testID="h" />,
      'h-action'
    )
    const flat = flattenStyle(style, { pressed: true })
    expect(flat.opacity).toBe(INTERACTION.pressedOpacity)
    expect(flat.transform).toEqual([{ scale: INTERACTION.pressedScale }])
  })
})
