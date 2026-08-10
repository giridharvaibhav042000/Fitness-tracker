import { render, screen, fireEvent } from '@testing-library/react-native'
import EmptyState from '../EmptyState'
import { flattenStyle } from '../../../test-utils/styleHelpers'

describe('EmptyState', () => {
  it('renders the message', async () => {
    await render(<EmptyState icon="🏋️" message="No PRs yet" />)
    expect(screen.getByText('No PRs yet')).toBeTruthy()
  })

  it('renders the icon glyph', async () => {
    await render(<EmptyState icon="🏋️" message="No PRs yet" testID="e" />)
    expect(screen.getByTestId('e-icon', { includeHiddenElements: true }).props.children).toBe('🏋️')
  })

  it('hides the decorative icon from screen readers', async () => {
    await render(<EmptyState icon="🏋️" message="No PRs yet" testID="e" />)
    const icon = screen.getByTestId('e-icon', { includeHiddenElements: true })
    expect(icon.props.accessibilityElementsHidden).toBe(true)
    expect(icon.props.importantForAccessibility).toBe('no-hide-descendants')
  })

  it('renders no action when none is given', async () => {
    await render(<EmptyState icon="🍽️" message="No meals logged" testID="e" />)
    expect(screen.queryByTestId('e-action')).toBeNull()
  })

  it('renders the action label via the Button', async () => {
    await render(
      <EmptyState icon="🍽️" message="No meals logged" actionLabel="Add meal" onAction={() => {}} testID="e" />
    )
    expect(screen.getByText('Add meal')).toBeTruthy()
  })

  it('fires onAction when the action is pressed', async () => {
    const onAction = jest.fn()
    await render(<EmptyState icon="🍽️" message="No meals logged" actionLabel="Add meal" onAction={onAction} testID="e" />)
    await fireEvent.press(screen.getByTestId('e-action'))
    expect(onAction).toHaveBeenCalledTimes(1)
  })

  it('lets a caller style override the internal layout style', async () => {
    await render(
      <EmptyState icon="🍽️" message="No meals logged" testID="e" style={{ paddingVertical: 4, marginTop: 32 }} />
    )
    const flat = flattenStyle(screen.getByTestId('e').props.style)
    expect(flat.paddingVertical).toBe(4)
    expect(flat.marginTop).toBe(32)
  })
})
