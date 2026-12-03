// Fake of the chrome APIs so the extension scripts can run in tests.
// set() fires the onChanged listeners like chrome.storage does.
import { vi } from "vitest"

const stored: Record<string, unknown> = {}
const listeners: Array<(changes: Record<string, chrome.storage.StorageChange>, area: string) => void> = []
const installedListeners: Array<() => void> = []

// A plain array, not a mock: vitest clears mock calls made while the test file
// loads, and a call moved out of the install listener must still be visible.
export const panelBehaviorCalls: chrome.sidePanel.PanelBehavior[] = []

// Fires chrome.runtime.onInstalled, like a fresh install or an update does.
export function fireInstalled(): void {
  for (const listener of installedListeners) listener()
}

vi.stubGlobal("chrome", {
  storage: {
    sync: {
      get(defaults: Record<string, unknown>) {
        // Deep copy: editing the returned values must not change the stored data. chrome.storage also returns copies, never shared references.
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
  runtime: {
    onInstalled: {
      addListener(listener: () => void) {
        installedListeners.push(listener)
      },
    },
  },
  sidePanel: {
    setPanelBehavior(behavior: chrome.sidePanel.PanelBehavior) {
      panelBehaviorCalls.push(behavior)
      return Promise.resolve()
    },
  },
})
