import { Modal, View, Text, Pressable } from 'react-native'
import { SURFACES, SPACING, ELEVATION } from '../../theme/tokens'

type Props = {
  visible: boolean
  onClose: () => void
  title: string
  children: React.ReactNode
  testID?: string
}

export default function Sheet({ visible, onClose, title, children, testID }: Props) {
  if (!visible) return null

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <View style={{ flex: 1, justifyContent: 'flex-end', backgroundColor: ELEVATION.scrim }}>
        <View
          testID={testID}
          style={{
            backgroundColor: SURFACES.card,
            borderTopLeftRadius: 20,
            borderTopRightRadius: 20,
            padding: SPACING.xl,
            paddingBottom: SPACING.xl * 2,
          }}
        >
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: SPACING.lg }}>
            <Text className="text-text font-display text-lg">{title}</Text>
            <Pressable
              testID={testID ? `${testID}-close` : undefined}
              onPress={onClose}
              accessibilityRole="button"
              accessibilityLabel="Close"
              hitSlop={12}
              style={{ minHeight: 44, minWidth: 44, alignItems: 'flex-end', justifyContent: 'center' }}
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
