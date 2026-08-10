import { render, screen } from '@testing-library/react-native'
import TestRenderer, { act } from 'react-test-renderer'
import { View, Text, ScrollView, RefreshControl } from 'react-native'
import Screen from '../Screen'
import { SPACING } from '../../../theme/tokens'

describe('Screen', () => {
  it('renders its children', async () => {
    await render(<Screen><Text>hello</Text></Screen>)
    expect(screen.getByText('hello')).toBeTruthy()
  })

  it('forwards testID to the root', async () => {
    await render(<Screen testID="my-screen"><Text>hi</Text></Screen>)
    expect(screen.getByTestId('my-screen')).toBeTruthy()
  })

  it('renders a scroll view by default', async () => {
    await render(<Screen testID="s"><Text>hi</Text></Screen>)
    expect(screen.getByTestId('screen-scroll')).toBeTruthy()
  })

  it('omits the scroll view when scroll is false', async () => {
    await render(<Screen testID="s" scroll={false}><Text>hi</Text></Screen>)
    expect(screen.queryByTestId('screen-scroll')).toBeNull()
  })

  it('renders RefreshControl when onRefresh is supplied', () => {
    const onRefresh = jest.fn(() => Promise.resolve())
    let rendered
    act(() => {
      rendered = TestRenderer.create(
        <Screen testID="s" onRefresh={onRefresh}>
          <Text>content</Text>
        </Screen>
      )
    })
    const refreshControls = rendered!.root.findAllByType(RefreshControl)
    expect(refreshControls.length).toBe(1)
  })

  it('omits RefreshControl when onRefresh is not supplied', () => {
    let rendered
    act(() => {
      rendered = TestRenderer.create(
        <Screen testID="s">
          <Text>content</Text>
        </Screen>
      )
    })
    const refreshControls = rendered!.root.findAllByType(RefreshControl)
    expect(refreshControls.length).toBe(0)
  })

  it('invokes onRefresh callback and resets refreshing state', async () => {
    let resolveCallback!: () => void
    const callbackPromise = new Promise<void>(resolve => {
      resolveCallback = resolve
    })
    const onRefresh = jest.fn(() => callbackPromise)

    let rendered
    act(() => {
      rendered = TestRenderer.create(
        <Screen testID="s" onRefresh={onRefresh}>
          <Text>content</Text>
        </Screen>
      )
    })

    let refreshControl = rendered!.root.findByType(RefreshControl)
    expect(refreshControl.props.refreshing).toBe(false)

    // Start the refresh (synchronously calls setRefreshing(true))
    act(() => {
      refreshControl.props.onRefresh()
    })

    // At this point, handleRefresh has called setRefreshing(true) synchronously
    refreshControl = rendered!.root.findByType(RefreshControl)
    expect(refreshControl.props.refreshing).toBe(true)
    expect(onRefresh).toHaveBeenCalled()

    // Resolve the callback and wait for the state reset inside act
    resolveCallback()
    await act(async () => {
      await callbackPromise
    })

    // Check final state is reset to false
    refreshControl = rendered!.root.findByType(RefreshControl)
    expect(refreshControl.props.refreshing).toBe(false)
  })

  it('resets refreshing state when onRefresh callback rejects', async () => {
    let rejectCallback!: (reason: string) => void
    const callbackPromise = new Promise<void>((_, reject) => {
      rejectCallback = reject
    })
    const onRefresh = jest.fn(async () => {
      try {
        await callbackPromise
      } catch {
        // Swallow rejection to prevent unhandled rejection warnings
      }
    })

    let rendered
    act(() => {
      rendered = TestRenderer.create(
        <Screen testID="s" onRefresh={onRefresh}>
          <Text>content</Text>
        </Screen>
      )
    })

    let refreshControl = rendered!.root.findByType(RefreshControl)
    expect(refreshControl.props.refreshing).toBe(false)

    // Start the refresh
    act(() => {
      refreshControl.props.onRefresh()
    })

    // At this point, handleRefresh has called setRefreshing(true) synchronously
    refreshControl = rendered!.root.findByType(RefreshControl)
    expect(refreshControl.props.refreshing).toBe(true)
    expect(onRefresh).toHaveBeenCalled()

    // Reject the callback and wait for the finally block inside act
    rejectCallback('refresh failed')
    await act(async () => {
      // Wait for onRefresh to complete (including catching the rejection)
      await new Promise(resolve => setTimeout(resolve, 10))
    })

    // Check final state is reset to false even though callback rejected
    refreshControl = rendered!.root.findByType(RefreshControl)
    expect(refreshControl.props.refreshing).toBe(false)
  })

  it('applies padding when padded defaults to true', () => {
    let rendered
    act(() => {
      rendered = TestRenderer.create(
        <Screen testID="s">
          <Text>content</Text>
        </Screen>
      )
    })

    const scrollView = rendered!.root.findByType(ScrollView)
    expect(scrollView.props.contentContainerStyle.padding).toBe(SPACING.lg)
  })

  it('omits padding when padded is false', () => {
    let rendered
    act(() => {
      rendered = TestRenderer.create(
        <Screen testID="s" padded={false}>
          <Text>content</Text>
        </Screen>
      )
    })

    const scrollView = rendered!.root.findByType(ScrollView)
    expect(scrollView.props.contentContainerStyle.padding).toBe(0)
  })

  it('applies padding to View when scroll is false and padded defaults to true', () => {
    let rendered
    act(() => {
      rendered = TestRenderer.create(
        <Screen testID="s" scroll={false}>
          <Text>content</Text>
        </Screen>
      )
    })

    const view = rendered!.root.findByType(View)
    expect(view.props.style.padding).toBe(SPACING.lg)
  })

  it('omits padding from View when scroll is false and padded is false', () => {
    let rendered
    act(() => {
      rendered = TestRenderer.create(
        <Screen testID="s" scroll={false} padded={false}>
          <Text>content</Text>
        </Screen>
      )
    })

    const view = rendered!.root.findByType(View)
    expect(view.props.style.padding).toBe(0)
  })
})
