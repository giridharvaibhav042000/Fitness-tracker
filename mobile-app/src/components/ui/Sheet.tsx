import { Modal, View, Text, Pressable, type StyleProp, type ViewStyle } from 'react-native'
import { SURFACES, SPACING, ELEVATION, INTERACTION } from '../../theme/tokens'

export type SheetProps = {
  visible: boolean
  onClose: () => void
  title: string
  children: React.ReactNode
  testID?: string
  style?: StyleProp<ViewStyle>
}

export default function Sheet({ visible, onClose, title, children, testID, style }: SheetProps) {
  // No early return: Modal owns mount/unmount, which is what animationType="slide"
  // animates. Unmounting here would skip the exit animation entirely.
  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <View style={{ flex: 1, justifyContent: 'flex-end', backgroundColor: ELEVATION.scrim }}>
        <View
          testID={testID}
          style={[
            {
              backgroundColor: SURFACES.card,
              borderTopLeftRadius: 20,
              borderTopRightRadius: 20,
              padding: SPACING.xl,
              paddingBottom: SPACING.xl * 2,
            },
            style,
          ]}
        >
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: SPACING.lg }}>
            <Text className="text-text font-display text-lg">{title}</Text>
            <Pressable
              testID={testID ? `${testID}-close` : undefined}
              onPress={onClose}
              accessibilityRole="button"
              accessibilityLabel="Close"
              hitSlop={INTERACTION.hitSlop}
              style={({ pressed }) => [
                { minHeight: 44, minWidth: 44, alignItems: 'flex-end', justifyContent: 'center' },
                pressed
                  ? { opacity: INTERACTION.pressedOpacity, transform: [{ scale: INTERACTION.pressedScale }] }
                  : null,
              ]}
            >
              <Text className="text-soft text-xl">✕</Text>
            </Pressable>
          </View>
          {children}
        </View>
      </View>
    </Modal>
  )
}
