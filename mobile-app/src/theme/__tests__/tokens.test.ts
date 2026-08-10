import { SURFACES, CHART_COLORS, CHART_CHROME, SPACING, TYPE, BRAND, TEXT, STATUS, BORDER, ELEVATION, INTERACTION } from '../tokens'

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

  it('exposes the full chart chrome palette', () => {
    expect(CHART_CHROME).toEqual({
      surface: '#222222',
      muted: '#898781',
      grid: '#2c2c2a',
      baseline: '#383835',
    })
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

  it('exposes the brand colors', () => {
    expect(BRAND).toEqual({
      primary: '#f97316',
      accent: '#facc15',
    })
  })

  it('exposes the text color hierarchy', () => {
    expect(TEXT).toEqual({
      primary: '#f5f5f5',
      soft: '#a1a1aa',
      muted: '#52525b',
    })
  })

  it('exposes the status colors', () => {
    expect(STATUS).toEqual({
      good: '#0ca30c',
      bad: '#e06666',
    })
  })

  it('exposes the border color', () => {
    expect(BORDER).toBe('#2a2a2a')
  })

  it('exposes the shared interaction affordances', () => {
    expect(INTERACTION).toEqual({
      pressedOpacity: 0.7,
      pressedScale: 0.98,
      disabledOpacity: 0.4,
      hitSlop: 12,
    })
  })

  it('derives the interaction hit slop from the spacing rhythm', () => {
    expect(INTERACTION.hitSlop).toBe(SPACING.md)
  })

  it('exposes the elevation cues', () => {
    expect(ELEVATION).toEqual({
      shadow: '#000000',
      overlay: 'rgba(255,255,255,0.06)',
      scrim: 'rgba(0,0,0,0.6)',
    })
  })
})
