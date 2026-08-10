export const SURFACES = {
  bg: '#0f0f0f',
  surface: '#1a1a1a',
  card: '#222222',
  cardElevated: '#282828',
} as const

export const BRAND = {
  primary: '#f97316',
  accent: '#facc15',
} as const

export const TEXT = {
  primary: '#f5f5f5',
  soft: '#a1a1aa',
  muted: '#52525b',
} as const

export const BORDER = '#2a2a2a'

/** Elevation cues. Overlay is the top highlight on a raised surface; scrim dims content behind a modal/sheet. */
export const ELEVATION = {
  shadow: '#000000',
  overlay: 'rgba(255,255,255,0.06)',
  scrim: 'rgba(0,0,0,0.6)',
} as const

/**
 * Delta and state cues. Always paired with an arrow, icon, or label — never colour alone.
 * Both validated against the card surface #222222: good 4.74:1, bad 4.61:1, and the pair
 * separates under deutan/protan/tritan simulation. The secondary encoding is mandatory —
 * `bad` sits in the CVD warn band and is only legal because of it.
 */
export const STATUS = {
  good: '#0ca30c',
  bad: '#e06666',
} as const

/** Font sizes for the typography ramp. Families stay on Tailwind classes. */
export const TYPE = {
  displayLg: 28,
  displayMd: 20,
  stat: 32,
  body: 15,
  label: 11,
  caption: 12,
} as const

/**
 * Validated against surface #222222 with the dataviz validator.
 * Worst adjacent CVD dE 8.4, worst normal-vision dE 19.8, all >= 3:1 contrast.
 * Re-run the validator before adding a colour here.
 */
export const CHART_COLORS = {
  weight: '#d95926',
  protein: '#3987e5',
  carbs: '#199e70',
  fats: '#c98500',
} as const

export const CHART_CHROME = {
  surface: '#222222',
  muted: '#898781',
  grid: '#2c2c2a',
  baseline: '#383835',
} as const

export const SPACING = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
} as const

export type SpacingKey = keyof typeof SPACING

/** Shared press/disabled affordances. Every pressable primitive uses these — no local variants. */
export const INTERACTION = {
  pressedOpacity: 0.7,
  pressedScale: 0.98,
  disabledOpacity: 0.4,
  hitSlop: SPACING.md,
} as const
