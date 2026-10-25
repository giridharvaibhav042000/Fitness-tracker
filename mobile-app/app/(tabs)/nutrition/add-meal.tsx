import { useState } from 'react'
import { View, Text, ActivityIndicator, Alert } from 'react-native'
import { router } from 'expo-router'
import * as ImagePicker from 'expo-image-picker'
import { useNutrition } from '../../../src/hooks/useNutrition'
import { analyzeText, analyzeImage } from '../../../src/services/aiNutritionService'
import Screen from '../../../src/components/ui/Screen'
import Card from '../../../src/components/ui/Card'
import Button from '../../../src/components/ui/Button'
import TextField from '../../../src/components/ui/TextField'
import SectionHeader from '../../../src/components/ui/SectionHeader'
import BackLink from '../../../src/components/ui/BackLink'
import Reveal from '../../../src/components/ui/Reveal'
import { SPACING, TYPE, BRAND, TEXT } from '../../../src/theme/tokens'

export default function AddMealScreen() {
  const { addMeal }               = useNutrition()
  const [name, setName]           = useState('')
  const [protein, setProtein]     = useState('')
  const [carbs, setCarbs]         = useState('')
  const [fats, setFats]           = useState('')
  const [calories, setCalories]   = useState('')
  const [aiText, setAiText]       = useState('')
  const [analyzing, setAnalyzing] = useState(false)
  const [saving, setSaving]       = useState(false)

  const macroFields = [
    { key: 'protein',  label: 'Protein (g)', value: protein,  set: setProtein },
    { key: 'carbs',    label: 'Carbs (g)',   value: carbs,    set: setCarbs },
    { key: 'fats',     label: 'Fats (g)',    value: fats,     set: setFats },
    { key: 'calories', label: 'Calories',    value: calories, set: setCalories },
  ]

  const hasMacros = !!(protein || carbs || fats)

  function fillFromAI(result: any) {
    if (result.name)     setName(String(result.name))
    if (result.protein)  setProtein(String(result.protein))
    if (result.carbs)    setCarbs(String(result.carbs))
    if (result.fats)     setFats(String(result.fats))
    if (result.calories) setCalories(String(result.calories))
  }

  async function handleAIText() {
    if (!aiText.trim()) return
    setAnalyzing(true)
    try { fillFromAI(await analyzeText(aiText)) }
    catch (e: any) { Alert.alert('AI Error', e.message) }
    finally { setAnalyzing(false) }
  }

  async function handleCamera() {
    const { granted } = await ImagePicker.requestCameraPermissionsAsync()
    if (!granted) { Alert.alert('Permission needed', 'Camera access required'); return }
    const result = await ImagePicker.launchCameraAsync({ base64: true, quality: 0.5 })
    if (result.canceled || !result.assets[0].base64) return
    setAnalyzing(true)
    try { fillFromAI(await analyzeImage(result.assets[0].base64)) }
    catch (e: any) { Alert.alert('AI Error', e.message) }
    finally { setAnalyzing(false) }
  }

  async function handleSave() {
    if (!hasMacros) { Alert.alert('Enter macros', 'Add at least one of protein, carbs or fats.'); return }
    setSaving(true)
    try {
      await addMeal({
        name: name || 'Meal',
        protein: parseFloat(protein) || 0,
        carbs: parseFloat(carbs) || 0,
        fats: parseFloat(fats) || 0,
        calories: parseFloat(calories) || 0,
        fiber: 0,
      })
      router.back()
    } finally {
      setSaving(false)
    }
  }

  return (
    <Screen testID="add-meal" keyboardAvoiding>
      <BackLink />
      <Reveal>
        <Text className="text-text font-display" style={{ fontSize: TYPE.displayMd, marginBottom: SPACING.lg }}>
          Add Meal
        </Text>
      </Reveal>

      <SectionHeader title="AI Analysis" />
      <Reveal index={1}>
        <Card testID="ai-card" elevation="elevated" style={{ marginBottom: SPACING.xl }}>
          <TextField
            testID="ai-text"
            value={aiText}
            onChangeText={setAiText}
            placeholder="Describe your meal..."
            label="Describe your meal"
            multiline
            surface="surface"
            style={{ marginBottom: SPACING.md }}
          />
          {analyzing ? (
            <ActivityIndicator color={BRAND.primary} style={{ paddingVertical: SPACING.md }} />
          ) : (
            <View style={{ flexDirection: 'row', gap: SPACING.sm }}>
              <View style={{ flex: 1 }}>
                <Button
                  testID="ai-analyze"
                  label="Analyze Text"
                  variant="secondary"
                  disabled={!aiText.trim()}
                  onPress={handleAIText}
                />
              </View>
              <View style={{ flex: 1 }}>
                <Button testID="ai-photo" label="📷 Photo" variant="secondary" onPress={handleCamera} />
              </View>
            </View>
          )}
        </Card>
      </Reveal>

      <SectionHeader title="Details" />
      <Reveal index={2}>
        <TextField
          testID="meal-name"
          value={name}
          onChangeText={setName}
          placeholder="Meal name"
          label="Name"
          style={{ marginBottom: SPACING.md }}
        />

        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: SPACING.sm }}>
          {macroFields.map(field => (
            <TextField
              key={field.key}
              testID={`meal-${field.key}`}
              style={{ flexBasis: '47%', flexGrow: 1 }}
              label={field.label}
              placeholder="0"
              value={field.value}
              onChangeText={field.set}
              keyboardType="decimal-pad"
              align="center"
              mono
            />
          ))}
        </View>
      </Reveal>

      <View style={{ marginTop: SPACING.xl }}>
        <Button
          testID="meal-save"
          label={saving ? 'Saving…' : 'Save Meal'}
          disabled={!hasMacros || saving}
          onPress={handleSave}
        />
        {!hasMacros ? (
          <Text className="font-body text-xs" style={{ color: TEXT.muted, textAlign: 'center', marginTop: SPACING.sm }}>
            Enter at least one macro to save.
          </Text>
        ) : null}
      </View>
    </Screen>
  )
}
