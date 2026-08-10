import { SURFACES, CHART_COLORS, CHART_CHROME, SPACING, TYPE } from '../tokens'

describe('tokens', () => {
  it('exposes the four-level surface ladder', () => {
    expect(SURFACES).toEqual({
      bg: '#0f0f0f',
      surface: '#1a1a1a',
      card: '#222222',
      cardElevated: '#282828',
    })
  })

  it('uses the validated chart palette', () => {
    expect(CHART_COLORS).toEqual({
      weight: '#d95926',
      protein: '#3987e5',
      carbs: '#199e70',
      fats: '#c98500',
    })
  })

  it('renders charts on the card surface', () => {
    expect(CHART_CHROME.surface).toBe(SURFACES.card)
  })

  it('exposes only the 4/8/12/16/24 spacing rhythm', () => {
    expect(Object.values(SPACING)).toEqual([4, 8, 12, 16, 24])
  })

  it('exposes the typography ramp', () => {
    expect(TYPE).toEqual({
      displayLg: 28,
      displayMd: 20,
      stat: 32,
      body: 15,
      label: 11,
      caption: 12,
    })
  })
})
