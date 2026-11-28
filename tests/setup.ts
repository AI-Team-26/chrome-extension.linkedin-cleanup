// Fake of the chrome.storage API so the content script can run in tests.
// set() fires the onChanged listeners like the real API does.
import { vi } from "vitest"

const stored: Record<string, unknown> = {}
const listeners: Array<(changes: Record<string, chrome.storage.StorageChange>, area: string) => void> = []

vi.stubGlobal("chrome", {
  storage: {
    sync: {
      get(defaults: Record<string, unknown>) {
        // The real API serializes values, so callers never share array references.
        return Promise.resolve(structuredClone({ ...defaults, ...stored }))
      },
      set(items: Record<string, unknown>) {
        const changes: Record<string, chrome.storage.StorageChange> = {}
        for (const [key, value] of Object.entries(items)) {
          changes[key] = { oldValue: stored[key], newValue: structuredClone(value) }
          stored[key] = structuredClone(value)
        }
        for (const listener of listeners) listener(changes, "sync")
        return Promise.resolve()
      },
    },
    onChanged: {
      addListener(listener: (changes: Record<string, chrome.storage.StorageChange>, area: string) => void) {
        listeners.push(listener)
      },
    },
  },
})
