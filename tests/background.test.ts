import { describe, expect, it, vi } from "vitest"

// background.ts calls the chrome API as soon as it loads, so the fake has to be
// in place before the import inside the test.
describe("background worker", () => {
  it("opens the side panel on a toolbar icon click", async () => {
    const installedListeners: Array<() => void> = []
    const setPanelBehavior = vi
      .fn<(behavior: chrome.sidePanel.PanelBehavior) => Promise<void>>()
      .mockResolvedValue(undefined)

    vi.stubGlobal("chrome", {
      runtime: { onInstalled: { addListener: (listener: () => void) => installedListeners.push(listener) } },
      sidePanel: { setPanelBehavior },
    })

    await import("../src/background")
    expect(installedListeners).toHaveLength(1)

    installedListeners[0]()
    expect(setPanelBehavior).toHaveBeenCalledWith({ openPanelOnActionClick: true })
  })
})
