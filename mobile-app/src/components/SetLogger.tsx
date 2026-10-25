import { useState } from 'react'
import { View, Text, KeyboardAvoidingView, Platform } from 'react-native'
import TextField from './ui/TextField'
import Chip from './ui/Chip'
import Button from './ui/Button'
import { SPACING } from '../theme/tokens'

type Props = {
  setNumber: number
  defaultWeight: number
  defaultReps: number
  onSave: (weight: number, reps: number) => void
  onCancel: () => void
}

const LBS_TO_KG = 0.453592

/**
 * Body of the set-logging sheet. The surrounding sheet chrome (title, scrim,
 * close button) belongs to `ui/Sheet`, so this renders content only.
 */
export default function SetLogger({ setNumber, defaultWeight, defaultReps, onSave, onCancel }: Props) {
  const [weight, setWeight] = useState(defaultWeight ? String(defaultWeight) : '')
  const [reps, setReps]     = useState(defaultReps ? String(defaultReps) : '')
  const [unit, setUnit]     = useState<'kg' | 'lbs'>('kg')

  const w = parseFloat(weight)
  const r = parseInt(reps)
  const valid = !!w && !!r

  function handleSave() {
    if (!valid) return
    onSave(unit === 'lbs' ? parseFloat((w * LBS_TO_KG).toFixed(2)) : w, r)
  }

  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <Text className="text-soft font-body text-sm" style={{ marginBottom: SPACING.lg }}>Set {setNumber}</Text>

      <View style={{ flexDirection: 'row', gap: SPACING.sm, marginBottom: SPACING.lg }}>
        {(['kg', 'lbs'] as const).map(u => (
          <Chip key={u} testID={`unit-${u}`} label={u} selected={unit === u} onPress={() => setUnit(u)} />
        ))}
      </View>

      <View style={{ flexDirection: 'row', gap: SPACING.md, marginBottom: SPACING.xl }}>
        <TextField
          testID="set-weight"
          style={{ flex: 1 }}
          label={`Weight (${unit})`}
          value={weight}
          onChangeText={setWeight}
          keyboardType="decimal-pad"
          placeholder="0"
          align="center"
          mono
          surface="card"
        />
        <TextField
          testID="set-reps"
          style={{ flex: 1 }}
          label="Reps"
          value={reps}
          onChangeText={setReps}
          keyboardType="number-pad"
          placeholder="0"
          align="center"
          mono
          surface="card"
        />
      </View>

      <View style={{ flexDirection: 'row', gap: SPACING.md }}>
        <View style={{ flex: 1 }}>
          <Button testID="set-cancel" label="Cancel" variant="ghost" onPress={onCancel} />
        </View>
        <View style={{ flex: 1 }}>
          <Button testID="set-save" label="Save Set" onPress={handleSave} disabled={!valid} />
        </View>
      </View>
    </KeyboardAvoidingView>
  )
}
