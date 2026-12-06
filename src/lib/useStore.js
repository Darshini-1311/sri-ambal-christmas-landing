import { useSyncExternalStore } from 'react'
import { store } from './store'
export function useStore(key) {
  return useSyncExternalStore(
    (cb) => store.subscribe(key, cb),
    () => store.get(key),
    () => store.get(key),
  )
}
