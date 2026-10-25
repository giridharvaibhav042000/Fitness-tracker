import { useEffect, useSyncExternalStore } from 'react'
import AsyncStorage from '@react-native-async-storage/async-storage'

export type PersistentSetting<T> = {
  /** Subscribes this component to the shared value. */
  use: () => T
  /** Writes storage, then notifies every mounted consumer. */
  set: (value: T) => Promise<void>
  /** Drops the cached value so a suite can start clean. Tests only. */
  resetForTests: () => void
}

/**
 * One shared, AsyncStorage-backed value that every consumer reads.
 *
 * The hooks used to hold this in `useState`, which gave each component its own
 * copy: applying a split on the Programs screen updated that screen only, while
 * the workout list and day screen stayed mounted with stale values until the app
 * restarted. A single module-level value plus `useSyncExternalStore` keeps every
 * consumer in step.
 */
export function createPersistentSetting<T>(
  key: string,
  defaultValue: T,
  decode: (raw: string) => T = raw => raw as unknown as T,
  encode: (value: T) => string = value => String(value)
): PersistentSetting<T> {
  let value = defaultValue
  let hydrated = false
  let hydrating: Promise<void> | null = null
  const listeners = new Set<() => void>()

  const emit = () => { for (const listener of listeners) listener() }

  function hydrate(): Promise<void> {
    if (hydrated) return Promise.resolve()
    if (hydrating) return hydrating
    hydrating = AsyncStorage.getItem(key)
      .then(raw => { if (raw != null) value = decode(raw) })
      // A read failure leaves the default in place rather than blocking the UI.
      .catch(() => {})
      .then(() => {
        hydrated = true
        hydrating = null
        emit()
      })
    return hydrating
  }

  function subscribe(listener: () => void) {
    listeners.add(listener)
    return () => { listeners.delete(listener) }
  }

  return {
    use() {
      const current = useSyncExternalStore(subscribe, () => value)
      useEffect(() => { hydrate() }, [])
      return current
    },

    async set(next: T) {
      await AsyncStorage.setItem(key, encode(next))
      value = next
      // A write is itself a hydration: never overwrite it with a later read.
      hydrated = true
      emit()
    },

    resetForTests() {
      value = defaultValue
      hydrated = false
      hydrating = null
      emit()
    },
  }
}
