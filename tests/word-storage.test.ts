import { beforeEach, describe, expect, it, vi } from "vitest"
import { colors } from "../src/constants"

// The content script only runs on job pages.
vi.stubGlobal("location", { pathname: "/jobs/view/123/" })

const SECTION_HTML = '<div id="section"><div><h2>About the job</h2></div><p>Java and Kotlin</p></div>'

function markedTexts(): string[] {
  return Array.from(document.querySelectorAll("span[data-word-highlighted]")).map((span) => span.textContent ?? "")
}

describe("highlight words from chrome.storage", () => {
  beforeEach(() => {
    document.body.innerHTML = SECTION_HTML
  })

  it("reads the stored list at startup", async () => {
    await chrome.storage.sync.set({ goodWords: ["Kotlin"] })
    vi.resetModules()
    await import("../src/cleanup-job")
    await Promise.resolve()
    expect(markedTexts()).toEqual(["Kotlin"])
  })

  it("marks bad words in red", async () => {
    await chrome.storage.sync.set({ goodWords: [], badWords: ["Kotlin"] })
    vi.resetModules()
    await import("../src/cleanup-job")
    await Promise.resolve()
    const span = document.querySelector<HTMLElement>("span[data-word-highlighted]")!
    expect(span.textContent).toBe("Kotlin")
    expect(span.style.color).toBe(colors.badWord)
    // The fake storage persists across tests in this file.
    await chrome.storage.sync.set({ goodWords: undefined, badWords: [] })
  })

  it("shows red when a word is in both lists", async () => {
    await chrome.storage.sync.set({ goodWords: ["Kotlin"], badWords: ["Kotlin"] })
    vi.resetModules()
    await import("../src/cleanup-job")
    await Promise.resolve()
    const span = document.querySelector<HTMLElement>("span[data-word-highlighted]")!
    expect(span.textContent).toBe("Kotlin")
    expect(span.style.color).toBe(colors.badWord)
    // The fake storage persists across tests in this file.
    await chrome.storage.sync.set({ goodWords: undefined, badWords: [] })
  })

  it("applies edits live and removes marks of dropped words", async () => {
    await import("../src/cleanup-job")
    await chrome.storage.sync.set({ goodWords: ["Kotlin"] })
    expect(markedTexts()).toEqual(["Kotlin"])
    await chrome.storage.sync.set({ goodWords: ["Java"] })
    expect(markedTexts()).toEqual(["Java"])
  })

  it("falls back to the default list when the key is cleared", async () => {
    await import("../src/cleanup-job")
    await chrome.storage.sync.set({ goodWords: ["Kotlin"] })
    await chrome.storage.sync.set({ goodWords: undefined })
    expect(markedTexts()).toEqual(["Java"])
  })

  it("ignores changes to other storage keys", async () => {
    await import("../src/cleanup-job")
    await chrome.storage.sync.set({ goodWords: ["Kotlin"] })
    await chrome.storage.sync.set({ somethingElse: true })
    expect(markedTexts()).toEqual(["Kotlin"])
  })

  it("marks again after the section content is replaced", async () => {
    await import("../src/cleanup-job")
    await chrome.storage.sync.set({ goodWords: ["Kotlin"] })
    document.querySelector("#section p")!.innerHTML = "Kotlin again"
    await new Promise((resolve) => setTimeout(resolve, 0))
    expect(markedTexts()).toEqual(["Kotlin"])
  })
})
