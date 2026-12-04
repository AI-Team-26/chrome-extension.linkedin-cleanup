// Options page: choose what happens to the job description (expand, move to
// top, highlight words), edit the list of highlighted words, and choose which
// sections get hidden. Saving writes chrome.storage.sync, so open job pages
// pick the changes up live.

import {
  defaultHighlightWords,
  hideSectionRules,
  hiddenSectionDefaults,
  jobDescriptionDefaults,
  jobDescriptionOptions,
  type JobDescriptionKey,
  type SectionKey,
} from "./constants"

export function initOptions(): void {
  const list = document.querySelector<HTMLUListElement>("#word-list")
  const input = document.querySelector<HTMLInputElement>("#new-word")
  const addButton = document.querySelector<HTMLButtonElement>("#add-word")
  const sectionList = document.querySelector<HTMLDivElement>("#section-list")
  const jobDescriptionList = document.querySelector<HTMLDivElement>("#job-description-list")
  const saveButton = document.querySelector<HTMLButtonElement>("#save-words")
  const closeButton = document.querySelector<HTMLButtonElement>("#close-panel")
  const status = document.querySelector<HTMLSpanElement>("#status")
  if (!list || !input || !addButton || !sectionList || !jobDescriptionList || !saveButton || !closeButton || !status)
    return

  let words: string[] = []
  let sections: Record<SectionKey, boolean> = { ...hiddenSectionDefaults }
  let jobDescription: Record<JobDescriptionKey, boolean> = { ...jobDescriptionDefaults }

  // The page content changed, so any earlier save result no longer applies.
  const clearStatus = (): void => {
    status.textContent = ""
  }

  const renderWords = (): void => {
    clearStatus()
    list.innerHTML = ""
    for (const word of words) {
      const item = document.createElement("li")
      item.textContent = word
      const remove = document.createElement("button")
      remove.textContent = "❌"
      remove.setAttribute("aria-label", `Remove ${word}`)
      remove.addEventListener("click", () => {
        words = words.filter((other) => other !== word)
        renderWords()
      })
      item.append(remove)
      list.append(item)
    }
  }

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

  chrome.storage.sync
    .get({
      highlightWords: defaultHighlightWords,
      hiddenSections: hiddenSectionDefaults,
      jobDescription: jobDescriptionDefaults,
    })
    .then((stored) => {
      words = stored.highlightWords as string[]
      sections = { ...hiddenSectionDefaults, ...(stored.hiddenSections as Partial<Record<SectionKey, boolean>>) }
      jobDescription = {
        ...jobDescriptionDefaults,
        ...(stored.jobDescription as Partial<Record<JobDescriptionKey, boolean>>),
      }
      renderWords()
      renderSections()
      renderJobDescriptionOptions()
    })

  addButton.addEventListener("click", () => {
    const word = input.value.trim()
    // Matching is case-insensitive, so the same word in another case is a duplicate.
    if (!word || words.some((other) => other.toLowerCase() === word.toLowerCase())) return
    words.push(word)
    input.value = ""
    renderWords()
  })

  saveButton.addEventListener("click", () => {
    chrome.storage.sync
      .set({ highlightWords: words, hiddenSections: sections, jobDescription })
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
