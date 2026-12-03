import { describe, expect, it } from "vitest"
import { fireInstalled, setPanelBehavior } from "./setup"
import "../src/background"

describe("background worker", () => {
  it("opens the side panel on a toolbar icon click", () => {
    fireInstalled()
    expect(setPanelBehavior).toHaveBeenCalledWith({ openPanelOnActionClick: true })
  })
})
