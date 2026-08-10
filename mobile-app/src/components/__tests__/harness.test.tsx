import { render, screen } from '@testing-library/react-native'
import MacroBar from '../MacroBar'

describe('test harness', () => {
  it('renders a component that uses NativeWind className props', async () => {
    await render(<MacroBar label="Protein" value={50} target={100} color="#3987e5" />)
    expect(screen.getByText('Protein')).toBeTruthy()
  })
})
