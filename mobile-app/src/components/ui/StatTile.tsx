import { View, Text } from 'react-native'
import Card from './Card'
import { BRAND, STATUS, TYPE, SPACING } from '../../theme/tokens'

type Props = {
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
}: Props) {
  const valueColor = accent === 'primary' ? BRAND.primary : BRAND.accent
  const accessibilityLabel = `${label}: ${value}${unit ? ` ${unit}` : ''}`

  let deltaColor: string = STATUS.good
  let deltaText = ''
  if (delta !== undefined && delta !== 0) {
    const up = delta > 0
    const good = deltaGoodWhen === 'up' ? up : !up
    deltaColor = good ? STATUS.good : STATUS.bad
    deltaText = `${up ? '▲' : '▼'} ${Math.abs(delta)}`
  }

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
