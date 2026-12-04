import { beforeEach, describe, expect, it, vi } from "vitest"
import {
  defaultHighlightWords,
  hideSectionRules,
  hiddenSectionDefaults,
  jobDescriptionDefaults,
  jobDescriptionOptions,
} from "../src/constants"
import { initOptions } from "../src/options"

const PAGE_HTML = `
  <div id="job-description-list"></div>
  <div id="section-list"></div>
  <ul id="word-list"></ul>
  <input id="new-word" type="text" />
  <button id="add-word">Add</button>
  <button id="save-words">Save</button>
  <button id="close-panel">Close</button>
  <span id="status"></span>
`

function listedSections(): HTMLInputElement[] {
  return Array.from(document.querySelectorAll<HTMLInputElement>("#section-list input[type=checkbox]"))
}

function listedWords(): string[] {
  return Array.from(document.querySelectorAll("#word-list li")).map((li) => li.firstChild?.textContent ?? "")
}

async function setUpPage(): Promise<void> {
  document.body.innerHTML = PAGE_HTML
  initOptions()
  await Promise.resolve()
}

describe("options page", () => {
  beforeEach(async () => {
    await chrome.storage.sync.set({
      highlightWords: defaultHighlightWords,
      hiddenSections: hiddenSectionDefaults,
      jobDescription: jobDescriptionDefaults,
    })
  })

  it("shows the stored word list", async () => {
    await chrome.storage.sync.set({ highlightWords: ["Java", "Rust"] })
    await setUpPage()
    expect(listedWords()).toEqual(["Java", "Rust"])
  })

  it("adds a typed word and clears the input", async () => {
    await setUpPage()
    const input = document.querySelector<HTMLInputElement>("#new-word")!
    input.value = " Kotlin "
    document.querySelector<HTMLButtonElement>("#add-word")!.click()
    expect(listedWords()).toEqual([...defaultHighlightWords, "Kotlin"])
    expect(input.value).toBe("")
  })

  it("ignores blank words and duplicates in any case", async () => {
    await setUpPage()
    const input = document.querySelector<HTMLInputElement>("#new-word")!
    const add = document.querySelector<HTMLButtonElement>("#add-word")!
    input.value = "   "
    add.click()
    input.value = "JAVA"
    add.click()
    expect(listedWords()).toEqual(defaultHighlightWords)
  })

  it("removes a word with its Remove button", async () => {
    await chrome.storage.sync.set({ highlightWords: ["Java", "Rust"] })
    await setUpPage()
    document.querySelector<HTMLButtonElement>("#word-list li button")!.click()
    expect(listedWords()).toEqual(["Rust"])
  })

  it("saves the list to chrome.storage.sync and shows Saved", async () => {
    await setUpPage()
    const input = document.querySelector<HTMLInputElement>("#new-word")!
    input.value = "Kotlin"
    document.querySelector<HTMLButtonElement>("#add-word")!.click()
    document.querySelector<HTMLButtonElement>("#save-words")!.click()
    await Promise.resolve()
    const stored = await chrome.storage.sync.get({ highlightWords: [] })
    expect(stored.highlightWords).toEqual([...defaultHighlightWords, "Kotlin"])
    expect(document.querySelector("#status")!.textContent).toBe("Saved")
  })

  it("clears the Saved status when the list changes again", async () => {
    await setUpPage()
    document.querySelector<HTMLButtonElement>("#save-words")!.click()
    await Promise.resolve()
    expect(document.querySelector("#status")!.textContent).toBe("Saved")
    document.querySelector<HTMLButtonElement>("#word-list li button")!.click()
    expect(document.querySelector("#status")!.textContent).toBe("")
  })

  it("shows Save failed in red when the storage write fails, green again on retry", async () => {
    await setUpPage()
    const status = document.querySelector<HTMLSpanElement>("#status")!
    const save = document.querySelector<HTMLButtonElement>("#save-words")!
    vi.spyOn(chrome.storage.sync, "set").mockRejectedValueOnce(new Error("quota exceeded"))
    save.click()
    await Promise.resolve()
    await Promise.resolve()
    expect(status.textContent).toBe("Save failed")
    expect(status.classList.contains("error")).toBe(true)
    save.click()
    await Promise.resolve()
    expect(status.textContent).toBe("Saved")
    expect(status.classList.contains("error")).toBe(false)
  })

  it("shows one checked section for each hide rule", async () => {
    await setUpPage()
    expect(listedSections()).toHaveLength(hideSectionRules.length)
    for (const checkbox of listedSections()) expect(checkbox.checked).toBe(true)
    expect(document.querySelector("#section-list")!.textContent).toContain("Your profile and resume")
  })

  it("shows a stored section setting as unchecked", async () => {
    await chrome.storage.sync.set({ hiddenSections: { ...hiddenSectionDefaults, profileAndResume: false } })
    await setUpPage()
    const checkbox = listedSections()[hideSectionRules.findIndex((rule) => rule.key === "profileAndResume")]
    expect(checkbox.checked).toBe(false)
  })

  it("saves the section settings with the word list", async () => {
    await setUpPage()
    const checkbox = listedSections()[hideSectionRules.findIndex((rule) => rule.key === "profileAndResume")]
    checkbox.checked = false
    checkbox.dispatchEvent(new Event("change"))
    document.querySelector<HTMLButtonElement>("#save-words")!.click()
    await Promise.resolve()
    const stored = await chrome.storage.sync.get({ hiddenSections: hiddenSectionDefaults })
    expect(stored.hiddenSections).toEqual({ ...hiddenSectionDefaults, profileAndResume: false })
  })

  it("shows one checked option for each job description action", async () => {
    await setUpPage()
    const checkboxes = Array.from(document.querySelectorAll<HTMLInputElement>("#job-description-list input"))
    expect(checkboxes).toHaveLength(jobDescriptionOptions.length)
    for (const checkbox of checkboxes) expect(checkbox.checked).toBe(true)
    expect(document.querySelector("#job-description-list")!.textContent).toContain("Move job description to the top")
  })

  it("shows a stored job description setting as unchecked", async () => {
    await chrome.storage.sync.set({ jobDescription: { ...jobDescriptionDefaults, moveToTop: false } })
    await setUpPage()
    const index = jobDescriptionOptions.findIndex((option) => option.key === "moveToTop")
    const checkboxes = document.querySelectorAll<HTMLInputElement>("#job-description-list input")
    expect(checkboxes[index].checked).toBe(false)
  })

  it("saves the job description settings and clears the Saved status on a change", async () => {
    await setUpPage()
    const checkbox = document.querySelectorAll<HTMLInputElement>("#job-description-list input")[0]
    checkbox.checked = false
    checkbox.dispatchEvent(new Event("change"))
    document.querySelector<HTMLButtonElement>("#save-words")!.click()
    await Promise.resolve()
    const stored = await chrome.storage.sync.get({ jobDescription: jobDescriptionDefaults })
    expect(stored.jobDescription).toEqual({ ...jobDescriptionDefaults, [jobDescriptionOptions[0].key]: false })
    expect(document.querySelector("#status")!.textContent).toBe("Saved")
    checkbox.checked = true
    checkbox.dispatchEvent(new Event("change"))
    expect(document.querySelector("#status")!.textContent).toBe("")
  })

  it("closes the side panel when Close is clicked", async () => {
    await setUpPage()
    const close = vi.spyOn(window, "close").mockImplementation(() => {})
    document.querySelector<HTMLButtonElement>("#close-panel")!.click()
    expect(close).toHaveBeenCalled()
  })

  it("clears the Saved status when a section setting changes", async () => {
    await setUpPage()
    document.querySelector<HTMLButtonElement>("#save-words")!.click()
    await Promise.resolve()
    expect(document.querySelector("#status")!.textContent).toBe("Saved")
    const checkbox = listedSections()[0]
    checkbox.checked = false
    checkbox.dispatchEvent(new Event("change"))
    expect(document.querySelector("#status")!.textContent).toBe("")
  })
})
