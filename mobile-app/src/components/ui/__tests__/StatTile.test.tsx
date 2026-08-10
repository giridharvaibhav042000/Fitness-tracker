import { render, screen } from '@testing-library/react-native'
import StatTile from '../StatTile'
import { BRAND, STATUS } from '../../../theme/tokens'

describe('StatTile', () => {
  it('renders label and value', async () => {
    await render(<StatTile label="Day streak" value={7} />)
    expect(screen.getByText('Day streak')).toBeTruthy()
    expect(screen.getByText('7')).toBeTruthy()
  })

  it('renders the unit when given', async () => {
    await render(<StatTile label="Weight" value={82.4} unit="kg" />)
    expect(screen.getByText('kg')).toBeTruthy()
  })

  it('renders a positive delta with an up arrow', async () => {
    await render(<StatTile label="Weight" value={82.4} delta={1.2} />)
    expect(screen.getByText('▲ 1.2')).toBeTruthy()
  })

  it('renders a negative delta with a down arrow', async () => {
    await render(<StatTile label="Weight" value={82.4} delta={-1.2} />)
    expect(screen.getByText('▼ 1.2')).toBeTruthy()
  })

  it('omits the delta row when delta is undefined', async () => {
    await render(<StatTile label="Weight" value={82.4} testID="t" />)
    expect(screen.queryByTestId('t-delta')).toBeNull()
  })

  it('omits the delta row when delta is exactly zero', async () => {
    await render(<StatTile label="Weight" value={82.4} delta={0} testID="t" />)
    expect(screen.queryByTestId('t-delta')).toBeNull()
  })

  it('describes itself for screen readers', async () => {
    await render(<StatTile label="Day streak" value={7} testID="t" />)
    expect(screen.getByTestId('t').props.accessibilityLabel).toBe('Day streak: 7')
  })

  it('speaks an upward delta in the accessibility label', async () => {
    await render(<StatTile label="Weight" value={82.4} unit="kg" delta={1.2} testID="t" />)
    expect(screen.getByTestId('t').props.accessibilityLabel).toBe('Weight: 82.4 kg, up 1.2')
  })

  it('speaks a downward delta in the accessibility label', async () => {
    await render(<StatTile label="Weight" value={82.4} unit="kg" delta={-1.2} testID="t" />)
    expect(screen.getByTestId('t').props.accessibilityLabel).toBe('Weight: 82.4 kg, down 1.2')
  })

  it('speaks no delta when delta is zero', async () => {
    await render(<StatTile label="Weight" value={82.4} unit="kg" delta={0} testID="t" />)
    expect(screen.getByTestId('t').props.accessibilityLabel).toBe('Weight: 82.4 kg')
  })

  it('reads a downward delta as good when deltaGoodWhen is down', async () => {
    await render(<StatTile label="Weight" value={80} delta={-1.2} deltaGoodWhen="down" testID="t" />)
    expect(screen.getByTestId('t-delta').props.style.color).toBe(STATUS.good)
  })

  it('reads an upward delta as bad when deltaGoodWhen defaults to up but delta is negative', async () => {
    await render(<StatTile label="Weight" value={80} delta={-1.2} testID="t" />)
    expect(screen.getByTestId('t-delta').props.style.color).toBe(STATUS.bad)
  })

  it('uses BRAND.primary for the value colour by default', async () => {
    await render(<StatTile label="Day streak" value={7} testID="t" />)
    expect(screen.getByText('7').props.style.color).toBe(BRAND.primary)
  })

  it('uses BRAND.accent for the value colour when accent is accent', async () => {
    await render(<StatTile label="Day streak" value={7} accent="accent" testID="t" />)
    expect(screen.getByText('7').props.style.color).toBe(BRAND.accent)
  })
})
