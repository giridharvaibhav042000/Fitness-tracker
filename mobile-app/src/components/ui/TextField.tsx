import { View, Text, TextInput, type KeyboardTypeOptions, type StyleProp, type ViewStyle } from 'react-native'
import { SURFACES, BORDER, TEXT, SPACING, BRAND } from '../../theme/tokens'

export type TextFieldProps = {
  value: string
  onChangeText: (next: string) => void
  placeholder?: string
  /** Rendered above the field and spoken as the input's accessible name. */
  label?: string
  keyboardType?: KeyboardTypeOptions
  autoCapitalize?: 'none' | 'sentences' | 'words' | 'characters'
  secureTextEntry?: boolean
  multiline?: boolean
  align?: 'left' | 'center'
  mono?: boolean
  surface?: 'surface' | 'card'
  testID?: string
  style?: StyleProp<ViewStyle>
}

export default function TextField({
  value,
  onChangeText,
  placeholder,
  label,
  keyboardType,
  autoCapitalize,
  secureTextEntry = false,
  multiline = false,
  align = 'left',
  mono = false,
  surface = 'surface',
  testID,
  style,
}: TextFieldProps) {
  return (
    <View style={style}>
      {label ? (
        <Text className="text-muted font-body text-xs" style={{ marginBottom: SPACING.xs }}>{label}</Text>
      ) : null}
      <TextInput
        testID={testID}
        className={mono ? 'font-mono' : 'font-body'}
        accessibilityLabel={label ?? placeholder}
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={TEXT.muted}
        selectionColor={BRAND.primary}
        keyboardType={keyboardType}
        autoCapitalize={autoCapitalize}
        secureTextEntry={secureTextEntry}
        multiline={multiline}
        style={{
          minHeight: 44,
          backgroundColor: surface === 'card' ? SURFACES.card : SURFACES.surface,
          borderWidth: 1,
          borderColor: BORDER,
          borderRadius: 12,
          color: TEXT.primary,
          paddingHorizontal: SPACING.md,
          paddingVertical: SPACING.md,
          textAlign: align,
          textAlignVertical: multiline ? 'top' : 'center',
        }}
      />
    </View>
  )
}
