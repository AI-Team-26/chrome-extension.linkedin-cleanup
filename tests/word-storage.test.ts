import { beforeEach, describe, expect, it, vi } from "vitest"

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
    await chrome.storage.sync.set({ highlightWords: ["Kotlin"] })
    vi.resetModules()
    await import("../src/expand-job-description")
    await Promise.resolve()
    expect(markedTexts()).toEqual(["Kotlin"])
  })

  it("applies edits live and removes marks of dropped words", async () => {
    await import("../src/expand-job-description")
    await chrome.storage.sync.set({ highlightWords: ["Kotlin"] })
    expect(markedTexts()).toEqual(["Kotlin"])
    await chrome.storage.sync.set({ highlightWords: ["Java"] })
    expect(markedTexts()).toEqual(["Java"])
  })

  it("falls back to the default list when the key is cleared", async () => {
    await import("../src/expand-job-description")
    await chrome.storage.sync.set({ highlightWords: ["Kotlin"] })
    await chrome.storage.sync.set({ highlightWords: undefined })
    expect(markedTexts()).toEqual(["Java"])
  })

  it("ignores changes to other storage keys", async () => {
    await import("../src/expand-job-description")
    await chrome.storage.sync.set({ highlightWords: ["Kotlin"] })
    await chrome.storage.sync.set({ somethingElse: true })
    expect(markedTexts()).toEqual(["Kotlin"])
  })

  it("marks again after the section content is replaced", async () => {
    await import("../src/expand-job-description")
    await chrome.storage.sync.set({ highlightWords: ["Kotlin"] })
    document.querySelector("#section p")!.innerHTML = "Kotlin again"
    await new Promise((resolve) => setTimeout(resolve, 0))
    expect(markedTexts()).toEqual(["Kotlin"])
  })
})
