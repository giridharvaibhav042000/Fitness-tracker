import { View, Text } from 'react-native'
import { router } from 'expo-router'
import { useAuth } from '../../../src/hooks/useAuth'
import Screen from '../../../src/components/ui/Screen'
import Card from '../../../src/components/ui/Card'
import Button from '../../../src/components/ui/Button'
import Reveal from '../../../src/components/ui/Reveal'
import { SPACING, TYPE, TEXT } from '../../../src/theme/tokens'

const ITEMS = [
  { label: 'Training Guide',   route: '/(tabs)/more/training-guide', icon: '📖' },
  { label: 'Settings & Export', route: '/(tabs)/more/settings',      icon: '⚙️' },
]

export default function MoreScreen() {
  const { signOut, bypassed } = useAuth()

  return (
    <Screen testID="more">
      <Reveal>
        <Text className="text-text font-display" style={{ fontSize: TYPE.displayMd, marginBottom: SPACING.xl }}>
          More
        </Text>
      </Reveal>

      {ITEMS.map((item, i) => (
        <Reveal key={item.label} index={i} style={{ marginBottom: SPACING.md }}>
          <Card
            testID={`more-${item.label.split(' ')[0].toLowerCase()}`}
            onPress={() => router.push(item.route as any)}
            accessible
            accessibilityLabel={item.label}
            style={{ flexDirection: 'row', alignItems: 'center' }}
          >
            <Text style={{ fontSize: 20, marginRight: SPACING.md }}>{item.icon}</Text>
            <Text className="text-text font-body" style={{ flex: 1 }}>{item.label}</Text>
            <Text className="font-body text-lg" style={{ color: TEXT.muted }}>›</Text>
          </Card>
        </Reveal>
      ))}

      <View style={{ marginTop: SPACING.xl }}>
        {bypassed ? (
          <Text className="text-muted font-body text-xs" style={{ textAlign: 'center' }}>
            Login is bypassed in this build
          </Text>
        ) : (
          <Button testID="sign-out" label="Sign Out" variant="danger" onPress={signOut} />
        )}
      </View>
    </Screen>
  )
}
