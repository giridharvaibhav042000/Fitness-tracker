import { render, screen } from '@testing-library/react-native'
import { Text } from 'react-native'
import Screen from '../Screen'

describe('Screen', () => {
  it('renders its children', async () => {
    await render(<Screen><Text>hello</Text></Screen>)
    expect(screen.getByText('hello')).toBeTruthy()
  })

  it('forwards testID to the root', async () => {
    await render(<Screen testID="my-screen"><Text>hi</Text></Screen>)
    expect(screen.getByTestId('my-screen')).toBeTruthy()
  })

  it('renders a scroll view by default', async () => {
    await render(<Screen testID="s"><Text>hi</Text></Screen>)
    expect(screen.getByTestId('screen-scroll')).toBeTruthy()
  })

  it('omits the scroll view when scroll is false', async () => {
    await render(<Screen testID="s" scroll={false}><Text>hi</Text></Screen>)
    expect(screen.queryByTestId('screen-scroll')).toBeNull()
  })
})
