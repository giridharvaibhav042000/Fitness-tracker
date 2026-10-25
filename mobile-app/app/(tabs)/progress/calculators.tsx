import { useState } from 'react'
import { View, Text } from 'react-native'
import Screen from '../../../src/components/ui/Screen'
import Card from '../../../src/components/ui/Card'
import Chip from '../../../src/components/ui/Chip'
import TextField from '../../../src/components/ui/TextField'
import SectionHeader from '../../../src/components/ui/SectionHeader'
import BackLink from '../../../src/components/ui/BackLink'
import Reveal from '../../../src/components/ui/Reveal'
import { SPACING, TYPE, BRAND, TEXT } from '../../../src/theme/tokens'

function calcBMI(weight: number, heightCm: number) {
  return weight / Math.pow(heightCm / 100, 2)
}

function calcBMR(weight: number, heightCm: number, age: number, male: boolean) {
  return male
    ? 88.362 + 13.397 * weight + 4.799 * heightCm - 5.677 * age
    : 447.593 + 9.247 * weight + 3.098 * heightCm - 4.330 * age
}

function calcOneRM(weight: number, reps: number) {
  return weight * (1 + reps / 30)
}

/** Moderate activity multiplier, the middle of the standard Harris-Benedict band. */
const TDEE_MODERATE = 1.55

function Result({ label, value, testID }: { label: string; value: string; testID?: string }) {
  return (
    <View
      testID={testID}
      accessible
      accessibilityLabel={`${label}: ${value}`}
      style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: SPACING.sm }}
    >
      <Text className="text-soft font-body text-sm">{label}</Text>
      <Text className="font-mono text-sm" style={{ color: BRAND.primary }}>{value}</Text>
    </View>
  )
}

export default function CalculatorsScreen() {
  const [weight, setWeight] = useState('')
  const [height, setHeight] = useState('')
  const [age, setAge]       = useState('')
  const [male, setMale]     = useState(true)
  const [liftW, setLiftW]   = useState('')
  const [liftR, setLiftR]   = useState('')

  const w = parseFloat(weight), h = parseFloat(height), a = parseInt(age)
  const bmiVal = w && h ? calcBMI(w, h) : null
  const bmrVal = w && h && a ? calcBMR(w, h, a, male) : null
  const rmVal  = parseFloat(liftW) && parseInt(liftR) ? calcOneRM(parseFloat(liftW), parseInt(liftR)) : null
  const bmiCat = !bmiVal ? null : bmiVal < 18.5 ? 'Underweight' : bmiVal < 25 ? 'Normal' : bmiVal < 30 ? 'Overweight' : 'Obese'

  return (
    <Screen testID="calculators" keyboardAvoiding>
      <BackLink />
      <Reveal>
        <Text className="text-text font-display" style={{ fontSize: TYPE.displayMd, marginBottom: SPACING.lg }}>
          Calculators
        </Text>
      </Reveal>

      <SectionHeader title="BMI / BMR" />
      <Reveal index={1}>
        <Card testID="bmi-card" style={{ marginBottom: SPACING.xl }}>
          <View style={{ flexDirection: 'row', gap: SPACING.sm, marginBottom: SPACING.md }}>
            <TextField
              testID="input-weight" style={{ flex: 1 }} label="Weight (kg)" placeholder="0"
              value={weight} onChangeText={setWeight} keyboardType="decimal-pad" align="center" mono surface="surface"
            />
            <TextField
              testID="input-height" style={{ flex: 1 }} label="Height (cm)" placeholder="0"
              value={height} onChangeText={setHeight} keyboardType="decimal-pad" align="center" mono surface="surface"
            />
            <TextField
              testID="input-age" style={{ flex: 1 }} label="Age" placeholder="0"
              value={age} onChangeText={setAge} keyboardType="number-pad" align="center" mono surface="surface"
            />
          </View>

          <View style={{ flexDirection: 'row', gap: SPACING.sm }}>
            <Chip testID="sex-male"   label="Male"   selected={male}  onPress={() => setMale(true)} />
            <Chip testID="sex-female" label="Female" selected={!male} onPress={() => setMale(false)} />
          </View>

          {bmiVal != null ? <Result testID="result-bmi" label={`BMI (${bmiCat})`} value={bmiVal.toFixed(1)} /> : null}
          {bmrVal != null ? <Result testID="result-bmr" label="BMR" value={`${Math.round(bmrVal)} kcal/day`} /> : null}
          {bmrVal != null ? <Result testID="result-tdee" label="TDEE (moderate)" value={`${Math.round(bmrVal * TDEE_MODERATE)} kcal`} /> : null}
          {bmiVal == null && bmrVal == null ? (
            <Text className="font-body text-xs" style={{ color: TEXT.muted, marginTop: SPACING.md }}>
              Fill in weight and height to see results.
            </Text>
          ) : null}
        </Card>
      </Reveal>

      <SectionHeader title="1RM Calculator (Epley)" />
      <Reveal index={2}>
        <Card testID="rm-card">
          <View style={{ flexDirection: 'row', gap: SPACING.sm }}>
            <TextField
              testID="input-lift-weight" style={{ flex: 1 }} label="Weight (kg)" placeholder="0"
              value={liftW} onChangeText={setLiftW} keyboardType="decimal-pad" align="center" mono surface="surface"
            />
            <TextField
              testID="input-lift-reps" style={{ flex: 1 }} label="Reps" placeholder="0"
              value={liftR} onChangeText={setLiftR} keyboardType="number-pad" align="center" mono surface="surface"
            />
          </View>
          {rmVal != null ? (
            <Result testID="result-1rm" label="Estimated 1RM" value={`${Math.round(rmVal)} kg`} />
          ) : (
            <Text className="font-body text-xs" style={{ color: TEXT.muted, marginTop: SPACING.md }}>
              Enter a lift to estimate your one-rep max.
            </Text>
          )}
        </Card>
      </Reveal>
    </Screen>
  )
}
