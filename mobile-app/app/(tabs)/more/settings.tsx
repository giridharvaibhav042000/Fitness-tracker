import { useState } from 'react'
import { View, Text, Switch, Alert, ActivityIndicator } from 'react-native'
import { buildExportData, shareExport } from '../../../src/services/exportService'
import { todayStr } from '../../../src/services/nutritionService'
import Screen from '../../../src/components/ui/Screen'
import Card from '../../../src/components/ui/Card'
import Button from '../../../src/components/ui/Button'
import SectionHeader from '../../../src/components/ui/SectionHeader'
import BackLink from '../../../src/components/ui/BackLink'
import Reveal from '../../../src/components/ui/Reveal'
import { SPACING, TYPE, BRAND, BORDER, TEXT, SURFACES } from '../../../src/theme/tokens'

const LABELS: Record<string, string> = {
  workoutSessions: 'Workout Sessions',
  exerciseLogs: 'Exercise Logs',
  nutritionLogs: 'Nutrition Logs',
  personalRecords: 'Personal Records',
}

const EXPORT_WINDOW_DAYS = 30

export default function SettingsScreen() {
  const today    = todayStr()
  const monthAgo = new Date(Date.now() - EXPORT_WINDOW_DAYS * 86400000).toISOString().split('T')[0]
  const [include, setInclude] = useState({ workoutSessions: true, exerciseLogs: true, nutritionLogs: true, personalRecords: true })
  const [exporting, setExporting] = useState(false)

  function toggle(key: keyof typeof include) {
    setInclude(prev => ({ ...prev, [key]: !prev[key] }))
  }

  const nothingSelected = !Object.values(include).some(Boolean)

  async function handleExport() {
    setExporting(true)
    try {
      const data = await buildExportData({ from: monthAgo, to: today, include })
      await shareExport(data, monthAgo, today)
    } catch (e: any) {
      Alert.alert('Export failed', e.message)
    } finally {
      setExporting(false)
    }
  }

  return (
    <Screen testID="settings">
      <BackLink />
      <Reveal>
        <Text className="text-text font-display" style={{ fontSize: TYPE.displayMd, marginBottom: SPACING.lg }}>
          Settings
        </Text>
      </Reveal>

      <SectionHeader title={`Export data · last ${EXPORT_WINDOW_DAYS} days`} />

      {(Object.keys(include) as Array<keyof typeof include>).map((key, i) => (
        <Reveal key={key} index={i} style={{ marginBottom: SPACING.sm }}>
          <Card style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
            <Text className="text-text font-body" style={{ flex: 1 }}>{LABELS[key]}</Text>
            <Switch
              testID={`toggle-${key}`}
              value={include[key]}
              onValueChange={() => toggle(key)}
              accessibilityLabel={`Include ${LABELS[key]} in export`}
              trackColor={{ false: BORDER, true: BRAND.primary }}
              thumbColor={TEXT.primary}
            />
          </Card>
        </Reveal>
      ))}

      <View style={{ marginTop: SPACING.lg }}>
        {exporting ? (
          <ActivityIndicator color={BRAND.primary} style={{ paddingVertical: SPACING.md }} />
        ) : (
          <Button
            testID="export"
            label="Export to Device"
            disabled={nothingSelected}
            onPress={handleExport}
          />
        )}
        {nothingSelected ? (
          <Text className="font-body text-xs" style={{ color: TEXT.muted, textAlign: 'center', marginTop: SPACING.sm }}>
            Select at least one data type to export.
          </Text>
        ) : (
          <Text className="font-body text-xs" style={{ color: TEXT.muted, textAlign: 'center', marginTop: SPACING.sm }}>
            {monthAgo} to {today}
          </Text>
        )}
      </View>

      <View style={{ height: SPACING.xl, backgroundColor: SURFACES.bg }} />
    </Screen>
  )
}
