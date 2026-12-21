// Options page: choose what happens to the job description (expand, move to
// top, highlight words), edit the Good and Bad word lists, and choose which
// sections get hidden. Saving writes chrome.storage.sync, so open job pages
// pick the changes up live.

import {
  colors,
  hideSectionRules,
  hiddenSectionDefaults,
  jobDescriptionDefaults,
  jobDescriptionOptions,
  type JobDescriptionKey,
  type SectionKey,
} from "./constants"
import { getSettings } from "./settings"

export function initOptions(): void {
  const sectionList = document.querySelector<HTMLDivElement>("#section-list")
  const jobDescriptionList = document.querySelector<HTMLDivElement>("#job-description-list")
  const saveButton = document.querySelector<HTMLButtonElement>("#save")
  const closeButton = document.querySelector<HTMLButtonElement>("#close")
  const status = document.querySelector<HTMLSpanElement>("#status")
  if (!sectionList || !jobDescriptionList || !saveButton || !closeButton || !status) return

  let goodWords: string[] = []
  let badWords: string[] = []
  let sections: Record<SectionKey, boolean> = { ...hiddenSectionDefaults }
  let jobDescription: Record<JobDescriptionKey, boolean> = { ...jobDescriptionDefaults }

  // The page content changed, so any earlier save result no longer applies.
  const clearStatus = (): void => {
    status.textContent = ""
  }

  // Binds one word box: its list, text field and Add button. A word already in
  // either list is refused, always case-insensitive. Words are shown in the
  // same color used to highlight them on the job page. Returns a render
  // function called again once the stored settings arrive.
  const bindWordList = (
    listId: string,
    inputId: string,
    addButtonId: string,
    color: string,
    get: () => string[],
    set: (words: string[]) => void,
    others: () => string[],
  ): (() => void) => {
    const list = document.querySelector<HTMLUListElement>(`#${listId}`)!
    const input = document.querySelector<HTMLInputElement>(`#${inputId}`)!
    const addButton = document.querySelector<HTMLButtonElement>(`#${addButtonId}`)!
    if (!list || !input || !addButton) return () => {}

    const render = (): void => {
      clearStatus()
      list.innerHTML = ""
      if (get().length === 0) {
        const placeholder = document.createElement("li")
        placeholder.className = "empty"
        placeholder.textContent = "No words yet"
        list.append(placeholder)
        return
      }
      for (const word of get()) {
        const item = document.createElement("li")
        item.style.color = color
        item.textContent = word
        const remove = document.createElement("button")
        remove.textContent = "❌"
        remove.setAttribute("aria-label", `Remove ${word}`)
        remove.addEventListener("click", () => {
          set(get().filter((other) => other !== word))
          render()
        })
        item.append(remove)
        list.append(item)
      }
    }

    addButton.addEventListener("click", () => {
      const word = input.value.trim()
      // The check stays case-insensitive even when matching on the page is not.
      if (!word || [...get(), ...others()].some((other) => other.toLowerCase() === word.toLowerCase())) return
      set([...get(), word])
      input.value = ""
      render()
    })
    return render
  }

  const renderGoodWords = bindWordList(
    "good-words",
    "new-good-word",
    "add-good-word",
    colors.goodWord,
    () => goodWords,
    (words) => (goodWords = words),
    () => badWords,
  )
  const renderBadWords = bindWordList(
    "bad-words",
    "new-bad-word",
    "add-bad-word",
    colors.badWord,
    () => badWords,
    (words) => (badWords = words),
    () => goodWords,
  )

  const renderCheckboxes = (
    container: HTMLElement,
    items: { label: string; checked: boolean; onChange: (checked: boolean) => void }[],
  ): void => {
    clearStatus()
    container.innerHTML = ""
    for (const item of items) {
      const label = document.createElement("label")
      const checkbox = document.createElement("input")
      checkbox.type = "checkbox"
      checkbox.checked = item.checked
      checkbox.addEventListener("change", () => {
        item.onChange(checkbox.checked)
        clearStatus()
      })
      label.append(checkbox, ` ${item.label}`)
      container.append(label)
    }
  }

  const renderSections = (): void => {
    renderCheckboxes(
      sectionList,
      hideSectionRules.map((rule) => ({
        label: `Hide the "${rule.label}" section`,
        checked: sections[rule.key] !== false,
        onChange: (checked) => {
          sections = { ...sections, [rule.key]: checked }
        },
      })),
    )
  }

  const renderJobDescriptionOptions = (): void => {
    renderCheckboxes(
      jobDescriptionList,
      jobDescriptionOptions.map((option) => ({
        label: option.label,
        checked: jobDescription[option.key] !== false,
        onChange: (checked) => {
          jobDescription = { ...jobDescription, [option.key]: checked }
        },
      })),
    )
  }

  getSettings((stored) => {
    goodWords = stored.goodWords
    badWords = stored.badWords
    sections = stored.hiddenSections
    jobDescription = stored.jobDescription
    renderGoodWords()
    renderBadWords()
    renderSections()
    renderJobDescriptionOptions()
  })

  saveButton.addEventListener("click", () => {
    chrome.storage.sync
      // The old single-list key is dropped so its words cannot come back.
      .set({ goodWords, badWords, hiddenSections: sections, jobDescription, highlightWords: null })
      .then(() => {
        status.classList.remove("error")
        status.textContent = "Saved"
      })
      .catch(() => {
        status.classList.add("error")
        status.textContent = "Save failed"
      })
  })

  closeButton.addEventListener("click", () => window.close())
}

initOptions()
