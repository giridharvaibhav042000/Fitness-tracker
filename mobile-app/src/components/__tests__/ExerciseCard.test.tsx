import { render, screen, fireEvent } from '@testing-library/react-native'
import ExerciseCard from '../ExerciseCard'
import { flattenStyle } from '../../test-utils/styleHelpers'
import { BRAND, BORDER } from '../../theme/tokens'

const exercise = {
  name: 'Barbell Bench Press',
  sets: 3,
  reps: '6-8',
  rest: 90,
  muscle: 'Chest, Triceps',
  compulsory: true,
}

const log = (id: string, weight: number, reps: number) => ({
  id,
  exercise_name: exercise.name,
  weight,
  reps,
})

const noop = () => {}

function renderCard(props: Partial<React.ComponentProps<typeof ExerciseCard>> = {}) {
  return render(
    <ExerciseCard
      exercise={exercise}
      logs={[]}
      lastSet={null}
      onLogSet={noop}
      onEditSet={noop}
      {...props}
    />
  )
}

describe('ExerciseCard', () => {
  it('shows the exercise name', async () => {
    await renderCard()
    expect(screen.getByText('Barbell Bench Press')).toBeTruthy()
  })

  it('surfaces the muscle group the data already carries', async () => {
    await renderCard()
    expect(screen.getByText('Chest, Triceps')).toBeTruthy()
  })

  it('shows the set scheme and rest together', async () => {
    await renderCard()
    expect(screen.getByText('3 × 6-8  ·  90s rest')).toBeTruthy()
  })

  it('omits rest when the exercise has none', async () => {
    await renderCard({ exercise: { ...exercise, rest: undefined } })
    expect(screen.getByText('3 × 6-8')).toBeTruthy()
  })

  it('renders one pip per target set', async () => {
    await renderCard()
    expect(screen.getByTestId('pip-0')).toBeTruthy()
    expect(screen.getByTestId('pip-1')).toBeTruthy()
    expect(screen.getByTestId('pip-2')).toBeTruthy()
    expect(screen.queryByTestId('pip-3')).toBeNull()
  })

  it('fills a pip for each logged set', async () => {
    await renderCard({ logs: [log('a', 60, 8), log('b', 60, 7)] })
    expect(flattenStyle(screen.getByTestId('pip-0-done').props.style).backgroundColor).toBe(BRAND.primary)
    expect(flattenStyle(screen.getByTestId('pip-1-done').props.style).backgroundColor).toBe(BRAND.primary)
    expect(flattenStyle(screen.getByTestId('pip-2').props.style).backgroundColor).toBe(BORDER)
  })

  it('counts progress for screen readers', async () => {
    await renderCard({ logs: [log('a', 60, 8)] })
    expect(screen.getByLabelText('1 of 3 sets logged')).toBeTruthy()
  })

  it('labels the action with the next set number', async () => {
    await renderCard({ logs: [log('a', 60, 8)] })
    expect(screen.getByText('Set 2')).toBeTruthy()
  })

  it('logs the next set with the previous weight as the default', async () => {
    const onLogSet = jest.fn()
    await renderCard({ logs: [log('a', 60, 8)], lastSet: { weight: 60, reps: 8 }, onLogSet })
    await fireEvent.press(screen.getByTestId(`log-set-${exercise.name}`))
    expect(onLogSet).toHaveBeenCalledWith(2, 60, 6)
  })

  it('replaces the action with a done state once every set is logged', async () => {
    await renderCard({ logs: [log('a', 60, 8), log('b', 60, 7), log('c', 60, 6)] })
    expect(screen.getByTestId(`exercise-done-${exercise.name}`)).toBeTruthy()
    expect(screen.queryByTestId(`log-set-${exercise.name}`)).toBeNull()
  })

  it('suggests a progression from the last session', async () => {
    await renderCard({ lastSet: { weight: 60, reps: 8 } })
    expect(screen.getByText('↑ Try 62.5kg · last 60kg × 8')).toBeTruthy()
  })

  it('hides the progression hint once the exercise is finished', async () => {
    await renderCard({
      logs: [log('a', 60, 8), log('b', 60, 7), log('c', 60, 6)],
      lastSet: { weight: 60, reps: 8 },
    })
    expect(screen.queryByText(/Try 62.5kg/)).toBeNull()
  })

  it('lists the logged sets', async () => {
    await renderCard({ logs: [log('a', 60, 8)] })
    expect(screen.getByText('60kg × 8')).toBeTruthy()
  })

  it('keeps the action at the 44px minimum tap target', async () => {
    await renderCard()
    const flat = flattenStyle(screen.getByTestId(`log-set-${exercise.name}`).props.style)
    expect(flat.minHeight).toBeGreaterThanOrEqual(44)
  })

  it('recedes optional work so compulsory lifts read first', async () => {
    const required = await render(
      <ExerciseCard exercise={exercise} logs={[]} lastSet={null} onLogSet={noop} onEditSet={noop} />
    )
    const requiredOpacity = flattenStyle(
      required.getByTestId(`exercise-card-${exercise.name}`).props.style
    ).opacity
    required.unmount()

    await renderCard({ exercise: { ...exercise, compulsory: false } })
    const optionalOpacity = flattenStyle(
      screen.getByTestId(`exercise-card-${exercise.name}`).props.style
    ).opacity

    expect(optionalOpacity as number).toBeLessThan(requiredOpacity as number)
  })
})
