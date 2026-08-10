import { render, screen, fireEvent } from '@testing-library/react-native'
import SectionHeader from '../SectionHeader'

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
})
