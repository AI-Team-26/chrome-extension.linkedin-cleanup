import { describe, expect, it, vi } from "vitest"
import { defaultBadWords, defaultGoodWords, hiddenSectionDefaults, jobDescriptionDefaults } from "../src/constants"
import { getSettings, type Settings } from "../src/settings"

const read = (): Promise<Settings> => new Promise((resolve) => getSettings(resolve))

describe("settings reader", () => {
  it("fills the default for every setting that is not stored", async () => {
    await chrome.storage.sync.set({
      goodWords: undefined,
      badWords: undefined,
      highlightWords: undefined,
      hiddenSections: undefined,
      jobDescription: undefined,
    })
    const settings = await read()
    expect(settings.goodWords).toEqual(defaultGoodWords)
    expect(settings.badWords).toEqual(defaultBadWords)
    expect(settings.hiddenSections).toEqual(hiddenSectionDefaults)
    expect(settings.jobDescription).toEqual(jobDescriptionDefaults)
  })

  it("keeps a list saved under the old single-list key as Good", async () => {
    await chrome.storage.sync.set({ highlightWords: ["Kotlin"], goodWords: undefined, badWords: undefined })
    const settings = await read()
    expect(settings.goodWords).toEqual(["Kotlin"])
    expect(settings.badWords).toEqual(defaultBadWords)
  })

  it("lets a saved Good list win over the old single-list key", async () => {
    await chrome.storage.sync.set({ highlightWords: ["Kotlin"], goodWords: ["Java"] })
    const settings = await read()
    expect(settings.goodWords).toEqual(["Java"])
  })

  it("fills the defaults of the keys missing from a partly stored object", async () => {
    // An object saved before the other keys existed, like an older version of the Options page writes.
    await chrome.storage.sync.set({ hiddenSections: { profileAndResume: false }, jobDescription: { moveToTop: false } })
    const settings = await read()
    expect(settings.hiddenSections).toEqual({ ...hiddenSectionDefaults, profileAndResume: false })
    expect(settings.jobDescription).toEqual({ ...jobDescriptionDefaults, moveToTop: false })
  })

  it("calls back after the first read and again on any sync change", async () => {
    await chrome.storage.sync.set({ goodWords: ["Kotlin"] })
    vi.resetModules()
    const settingsModule = await import("../src/settings")
    const seen: string[][] = []
    settingsModule.onSettingsChanged((settings) => seen.push(settings.goodWords))
    await read()
    expect(seen).toEqual([["Kotlin"]])

    // A key the settings reader does not know must still refresh the page settings.
    await chrome.storage.sync.set({ someOtherKey: true })
    await read()
    expect(seen).toHaveLength(2)
  })
})
