import { Text } from 'react-native'
import { render, screen, act, waitFor } from '@testing-library/react-native'
import AsyncStorage from '@react-native-async-storage/async-storage'
import { useWorkoutSplit } from '../useWorkoutSplit'
import { useWorkoutMode } from '../useWorkoutMode'
import { WORKOUT_SETTINGS } from '../workoutSettings'
import { SPLITS } from '../../data/splits'
import { WORKOUT_MODES } from '../../data/programs'

/**
 * Two independent consumers of the same setting, as the app has in real use:
 * Programs applies a split while the workout list and the day screen are still
 * mounted further down the navigation stack.
 */
function SplitWriter() {
  const { applySplit } = useWorkoutSplit()
  ;(SplitWriter as any).applySplit = applySplit
  return null
}

function SplitReader({ testID }: { testID: string }) {
  const { split } = useWorkoutSplit()
  return <Text testID={testID}>{split}</Text>
}

function ModeWriter() {
  const { applyMode } = useWorkoutMode()
  ;(ModeWriter as any).applyMode = applyMode
  return null
}

function ModeReader({ testID }: { testID: string }) {
  const { mode } = useWorkoutMode()
  return <Text testID={testID}>{mode}</Text>
}

describe('shared workout settings', () => {
  beforeEach(async () => {
    await AsyncStorage.clear()
    // The stores are module singletons, so they outlive each test.
    for (const setting of WORKOUT_SETTINGS) setting.resetForTests()
  })

  it('shows the applied split to every mounted consumer', async () => {
    await render(
      <>
        <SplitWriter />
        <SplitReader testID="a" />
        <SplitReader testID="b" />
      </>
    )

    await act(async () => {
      await (SplitWriter as any).applySplit(SPLITS.AESTHETIC)
    })

    await waitFor(() => {
      expect(screen.getByTestId('a')).toHaveTextContent(SPLITS.AESTHETIC)
      expect(screen.getByTestId('b')).toHaveTextContent(SPLITS.AESTHETIC)
    })
  })

  it('persists the applied split', async () => {
    await render(<SplitWriter />)
    await act(async () => {
      await (SplitWriter as any).applySplit(SPLITS.AESTHETIC)
    })
    expect(await AsyncStorage.getItem('workoutSplit')).toBe(SPLITS.AESTHETIC)
  })

  it('shows the applied mode to every mounted consumer', async () => {
    await render(
      <>
        <ModeWriter />
        <ModeReader testID="a" />
        <ModeReader testID="b" />
      </>
    )

    await act(async () => {
      await (ModeWriter as any).applyMode(WORKOUT_MODES.CALI_ONLY)
    })

    await waitFor(() => {
      expect(screen.getByTestId('a')).toHaveTextContent(WORKOUT_MODES.CALI_ONLY)
      expect(screen.getByTestId('b')).toHaveTextContent(WORKOUT_MODES.CALI_ONLY)
    })
  })

  it('hydrates a consumer mounted after the value was stored', async () => {
    await AsyncStorage.setItem('workoutSplit', SPLITS.AESTHETIC)
    await render(<SplitReader testID="late" />)
    await waitFor(() => {
      expect(screen.getByTestId('late')).toHaveTextContent(SPLITS.AESTHETIC)
    })
  })
})
