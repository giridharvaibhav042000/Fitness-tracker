import { Text } from 'react-native'
import Screen from '../../../src/components/ui/Screen'
import Card from '../../../src/components/ui/Card'
import BackLink from '../../../src/components/ui/BackLink'
import Reveal from '../../../src/components/ui/Reveal'
import { SPACING, TYPE, BRAND } from '../../../src/theme/tokens'

const TIPS = [
  { title: 'Progressive Overload', body: 'Increase weight or reps each week by 2.5–5%. Track every set to spot plateaus early.' },
  { title: 'Rest & Recovery', body: 'Muscle grows during rest, not training. Aim for 7–9 hours sleep. Rest ≥48h before hitting the same muscle group.' },
  { title: 'Protein Timing', body: 'Hit your protein target daily — timing matters less than total intake. 1.6–2.2g per kg bodyweight.' },
  { title: 'Compound First', body: 'Start sessions with big compound lifts (Squat, Deadlift, Bench, Row) when energy is highest.' },
  { title: 'Mind-Muscle Connection', body: 'Slow the eccentric phase. Feel the target muscle working, not just moving weight from A to B.' },
  { title: 'Deload Weeks', body: 'Every 4–8 weeks, reduce volume by 40–50%. Prevents CNS fatigue and reduces injury risk.' },
]

export default function TrainingGuideScreen() {
  return (
    <Screen testID="training-guide">
      <BackLink />
      <Reveal>
        <Text className="text-text font-display" style={{ fontSize: TYPE.displayMd, marginBottom: SPACING.lg }}>
          Training Guide
        </Text>
      </Reveal>

      {TIPS.map((tip, i) => (
        <Reveal key={tip.title} index={i} style={{ marginBottom: SPACING.md }}>
          <Card testID={`tip-${i}`}>
            <Text className="font-display text-base" style={{ color: BRAND.primary, marginBottom: SPACING.sm }}>
              {tip.title}
            </Text>
            <Text className="text-soft font-body text-sm" style={{ lineHeight: 20 }}>{tip.body}</Text>
          </Card>
        </Reveal>
      ))}
    </Screen>
  )
}
