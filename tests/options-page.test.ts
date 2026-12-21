import { beforeEach, describe, expect, it, vi } from "vitest"
import {
  colors,
  defaultBadWords,
  defaultGoodWords,
  hideSectionRules,
  hiddenSectionDefaults,
  jobDescriptionDefaults,
  jobDescriptionOptions,
} from "../src/constants"
import { initOptions } from "../src/options-page"

const PAGE_HTML = `
  <div id="job-description-list"></div>
  <div id="section-list"></div>
  <ul class="word-list" id="good-words"></ul>
  <input id="new-good-word" type="text" />
  <button class="add-word" id="add-good-word">Add</button>
  <ul class="word-list" id="bad-words"></ul>
  <input id="new-bad-word" type="text" />
  <button class="add-word" id="add-bad-word">Add</button>
  <button id="save">Save</button>
  <button id="close">Close</button>
  <span id="status"></span>
`

function listedSections(): HTMLInputElement[] {
  return Array.from(document.querySelectorAll<HTMLInputElement>("#section-list input[type=checkbox]"))
}

function listedWords(listId: string): string[] {
  return Array.from(document.querySelectorAll(`#${listId} li:not(.empty)`)).map(
    (li) => li.firstChild?.textContent ?? "",
  )
}

function emptyNotice(listId: string): string | null {
  return document.querySelector(`#${listId} li.empty`)?.textContent ?? null
}

async function setUpPage(): Promise<void> {
  document.body.innerHTML = PAGE_HTML
  initOptions()
  await Promise.resolve()
}

describe("options page", () => {
  beforeEach(async () => {
    await chrome.storage.sync.set({
      goodWords: defaultGoodWords,
      badWords: defaultBadWords,
      hiddenSections: hiddenSectionDefaults,
      jobDescription: jobDescriptionDefaults,
    })
  })

  it("shows the stored word lists", async () => {
    await chrome.storage.sync.set({ goodWords: ["Java"], badWords: ["Rust"] })
    await setUpPage()
    expect(listedWords("good-words")).toEqual(["Java"])
    expect(listedWords("bad-words")).toEqual(["Rust"])
  })

  it("shows each word in the same color used on the job page", async () => {
    await chrome.storage.sync.set({ goodWords: ["Java"], badWords: ["Rust"] })
    await setUpPage()
    expect(document.querySelector<HTMLLIElement>("#good-words li")!.style.color).toBe(colors.goodWord)
    expect(document.querySelector<HTMLLIElement>("#bad-words li")!.style.color).toBe(colors.badWord)
  })

  it("shows a placeholder in an empty word list", async () => {
    await chrome.storage.sync.set({ goodWords: [], badWords: [] })
    await setUpPage()
    expect(emptyNotice("good-words")).toBe("No words yet")
    expect(emptyNotice("bad-words")).toBe("No words yet")
  })

  it("shows the placeholder again after the last word is removed", async () => {
    await chrome.storage.sync.set({ goodWords: ["Java"], badWords: [] })
    await setUpPage()
    document.querySelector<HTMLButtonElement>("#good-words li button")!.click()
    expect(listedWords("good-words")).toEqual([])
    expect(emptyNotice("good-words")).toBe("No words yet")
  })

  it("has no placeholder when the list has words", async () => {
    await chrome.storage.sync.set({ goodWords: ["Java"], badWords: [] })
    await setUpPage()
    expect(emptyNotice("good-words")).toBeNull()
    expect(listedWords("good-words")).toEqual(["Java"])
  })

  it("adds a typed word to its own list and clears the input", async () => {
    await setUpPage()
    const input = document.querySelector<HTMLInputElement>("#new-good-word")!
    input.value = " Kotlin "
    document.querySelector<HTMLButtonElement>("#add-good-word")!.click()
    expect(listedWords("good-words")).toEqual([...defaultGoodWords, "Kotlin"])
    expect(input.value).toBe("")
    expect(listedWords("bad-words")).toEqual(defaultBadWords)
  })

  it("ignores blank words and duplicates in any case", async () => {
    await setUpPage()
    const input = document.querySelector<HTMLInputElement>("#new-good-word")!
    const add = document.querySelector<HTMLButtonElement>("#add-good-word")!
    input.value = "   "
    add.click()
    input.value = "JAVA"
    add.click()
    expect(listedWords("good-words")).toEqual(defaultGoodWords)
  })

  it("does not add a word already in the other list, in any case", async () => {
    await chrome.storage.sync.set({ goodWords: ["Java"], badWords: [] })
    await setUpPage()
    const input = document.querySelector<HTMLInputElement>("#new-bad-word")!
    const add = document.querySelector<HTMLButtonElement>("#add-bad-word")!
    input.value = "java"
    add.click()
    expect(listedWords("bad-words")).toEqual([])
    input.value = "RUST"
    add.click()
    expect(listedWords("bad-words")).toEqual(["RUST"])
  })

  it("removes a word with its Remove button", async () => {
    await chrome.storage.sync.set({ goodWords: ["Java", "Rust"], badWords: [] })
    await setUpPage()
    document.querySelector<HTMLButtonElement>("#good-words li button")!.click()
    expect(listedWords("good-words")).toEqual(["Rust"])
  })

  it("saves both lists to chrome.storage.sync, drops the old key, and shows Saved", async () => {
    await chrome.storage.sync.set({ highlightWords: ["Old"] })
    await setUpPage()
    const input = document.querySelector<HTMLInputElement>("#new-good-word")!
    input.value = "Kotlin"
    document.querySelector<HTMLButtonElement>("#add-good-word")!.click()
    document.querySelector<HTMLButtonElement>("#save")!.click()
    await Promise.resolve()
    const stored = await chrome.storage.sync.get({ goodWords: [], badWords: [], highlightWords: null })
    expect(stored.goodWords).toEqual([...defaultGoodWords, "Kotlin"])
    expect(stored.badWords).toEqual(defaultBadWords)
    expect(stored.highlightWords).toBeNull()
    expect(document.querySelector("#status")!.textContent).toBe("Saved")
  })

  it("clears the Saved status when the list changes again", async () => {
    await setUpPage()
    document.querySelector<HTMLButtonElement>("#save")!.click()
    await Promise.resolve()
    expect(document.querySelector("#status")!.textContent).toBe("Saved")
    document.querySelector<HTMLButtonElement>("#good-words li button")!.click()
    expect(document.querySelector("#status")!.textContent).toBe("")
  })

  it("shows Save failed in red when the storage write fails, green again on retry", async () => {
    await setUpPage()
    const status = document.querySelector<HTMLSpanElement>("#status")!
    const save = document.querySelector<HTMLButtonElement>("#save")!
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
    document.querySelector<HTMLButtonElement>("#save")!.click()
    await Promise.resolve()
    const stored = await chrome.storage.sync.get({ hiddenSections: hiddenSectionDefaults })
    expect(stored.hiddenSections).toEqual({ ...hiddenSectionDefaults, profileAndResume: false })
  })

  it("shows one option per job description action with its stored state", async () => {
    await setUpPage()
    const checkboxes = Array.from(document.querySelectorAll<HTMLInputElement>("#job-description-list input"))
    expect(checkboxes).toHaveLength(jobDescriptionOptions.length)
    for (let i = 0; i < checkboxes.length; i++) {
      expect(checkboxes[i].checked).toBe(jobDescriptionDefaults[jobDescriptionOptions[i].key])
    }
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
    document.querySelector<HTMLButtonElement>("#save")!.click()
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
    document.querySelector<HTMLButtonElement>("#close")!.click()
    expect(close).toHaveBeenCalled()
  })

  it("clears the Saved status when a section setting changes", async () => {
    await setUpPage()
    document.querySelector<HTMLButtonElement>("#save")!.click()
    await Promise.resolve()
    expect(document.querySelector("#status")!.textContent).toBe("Saved")
    const checkbox = listedSections()[0]
    checkbox.checked = false
    checkbox.dispatchEvent(new Event("change"))
    expect(document.querySelector("#status")!.textContent).toBe("")
  })
})
