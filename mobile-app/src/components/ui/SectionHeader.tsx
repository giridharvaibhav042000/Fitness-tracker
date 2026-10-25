import { View, Text, Pressable } from 'react-native'
import { SPACING, INTERACTION } from '../../theme/tokens'
import { usePressed, PRESSED_STYLE } from './usePressed'

export type SectionHeaderProps = {
  title: string
  actionLabel?: string
  onAction?: () => void
  testID?: string
}

function Action({ label, onPress, testID }: { label: string; onPress: () => void; testID?: string }) {
  const { pressed, pressHandlers } = usePressed()

  return (
    <Pressable
      testID={testID}
      onPress={onPress}
      {...pressHandlers}
      accessibilityRole="button"
      hitSlop={INTERACTION.hitSlop}
      style={[{ minHeight: 44, justifyContent: 'center' }, pressed ? PRESSED_STYLE : null]}
    >
      <Text className="text-primary font-body text-xs">{label}</Text>
    </Pressable>
  )
}

export default function SectionHeader({ title, actionLabel, onAction, testID }: SectionHeaderProps) {
  return (
    <View
      testID={testID}
      style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: SPACING.sm }}
    >
      <Text className="text-soft font-body text-xs uppercase" style={{ letterSpacing: 1 }}>{title}</Text>
      {actionLabel && onAction ? (
        <Action label={actionLabel} onPress={onAction} testID={testID ? `${testID}-action` : undefined} />
      ) : null}
    </View>
  )
}
