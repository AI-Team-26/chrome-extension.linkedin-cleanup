import { describe, expect, it } from "vitest"
import { fireInstalled, panelBehaviorCalls } from "./setup"
import "../src/background"

describe("background worker", () => {
  it("opens the side panel on a toolbar icon click", () => {
    expect(panelBehaviorCalls).toEqual([])
    fireInstalled()
    expect(panelBehaviorCalls).toEqual([{ openPanelOnActionClick: true }])
  })
})
