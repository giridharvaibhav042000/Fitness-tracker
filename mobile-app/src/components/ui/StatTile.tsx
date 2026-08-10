import { View, Text } from 'react-native'
import Card from './Card'
import { BRAND, STATUS, TYPE, SPACING } from '../../theme/tokens'

export type StatTileProps = {
  label: string
  value: number | string
  unit?: string
  delta?: number
  deltaGoodWhen?: 'up' | 'down'
  accent?: 'primary' | 'accent'
  testID?: string
}

export default function StatTile({
  label,
  value,
  unit,
  delta,
  deltaGoodWhen = 'up',
  accent = 'primary',
  testID,
}: StatTileProps) {
  const valueColor = accent === 'primary' ? BRAND.primary : BRAND.accent

  let deltaColor: string = STATUS.good
  let deltaText = ''
  // The arrow glyph is the secondary encoding that makes the red/green STATUS pair
  // legal for colour-blind users. `accessible` on the Card collapses descendants into
  // one node, so the delta has to be spoken here or it is lost entirely.
  let spokenDelta = ''
  if (delta !== undefined && delta !== 0) {
    const up = delta > 0
    const good = deltaGoodWhen === 'up' ? up : !up
    deltaColor = good ? STATUS.good : STATUS.bad
    deltaText = `${up ? '▲' : '▼'} ${Math.abs(delta)}`
    spokenDelta = `, ${up ? 'up' : 'down'} ${Math.abs(delta)}`
  }

  const accessibilityLabel = `${label}: ${value}${unit ? ` ${unit}` : ''}${spokenDelta}`

  return (
    <Card testID={testID} accessible accessibilityLabel={accessibilityLabel}>
      <View style={{ flexDirection: 'row', alignItems: 'baseline' }}>
        <Text className="font-mono" style={{ color: valueColor, fontSize: TYPE.stat }}>{value}</Text>
        {unit ? <Text className="text-soft font-body" style={{ marginLeft: SPACING.xs }}>{unit}</Text> : null}
      </View>
      <Text className="text-soft font-body text-xs">{label}</Text>
      {deltaText ? (
        <Text
          testID={testID ? `${testID}-delta` : undefined}
          className="font-mono text-xs"
          style={{ color: deltaColor, marginTop: SPACING.xs }}
        >
          {deltaText}
        </Text>
      ) : null}
    </Card>
  )
}
