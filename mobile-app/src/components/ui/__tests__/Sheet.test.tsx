import { render, screen, fireEvent } from '@testing-library/react-native'
import { Text } from 'react-native'
import Sheet from '../Sheet'

describe('Sheet', () => {
  it('renders nothing when not visible', async () => {
    await render(<Sheet visible={false} onClose={() => {}} title="Log weight"><Text>body</Text></Sheet>)
    expect(screen.queryByText('body')).toBeNull()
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
})
