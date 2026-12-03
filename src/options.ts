// Options page: edit the list of words highlighted in the job description and
// choose which sections get hidden. Saving writes chrome.storage.sync, so open
// job pages pick the changes up live.

import { defaultHighlightWords, hideSectionRules, hiddenSectionDefaults, type SectionKey } from "./constants"

export function initOptions(): void {
  const list = document.querySelector<HTMLUListElement>("#word-list")
  const input = document.querySelector<HTMLInputElement>("#new-word")
  const addButton = document.querySelector<HTMLButtonElement>("#add-word")
  const sectionList = document.querySelector<HTMLDivElement>("#section-list")
  const saveButton = document.querySelector<HTMLButtonElement>("#save-words")
  const closeButton = document.querySelector<HTMLButtonElement>("#close-panel")
  const status = document.querySelector<HTMLSpanElement>("#status")
  if (!list || !input || !addButton || !sectionList || !saveButton || !closeButton || !status) return

  let words: string[] = []
  let sections: Record<SectionKey, boolean> = { ...hiddenSectionDefaults }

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

  const renderSections = (): void => {
    clearStatus()
    sectionList.innerHTML = ""
    for (const rule of hideSectionRules) {
      const label = document.createElement("label")
      const checkbox = document.createElement("input")
      checkbox.type = "checkbox"
      checkbox.checked = sections[rule.key] !== false
      checkbox.addEventListener("change", () => {
        sections = { ...sections, [rule.key]: checkbox.checked }
        clearStatus()
      })
      label.append(checkbox, ` Hide the "${rule.label}" section`)
      sectionList.append(label)
    }
  }

  chrome.storage.sync
    .get({ highlightWords: defaultHighlightWords, hiddenSections: hiddenSectionDefaults })
    .then((stored) => {
      words = stored.highlightWords as string[]
      sections = { ...hiddenSectionDefaults, ...(stored.hiddenSections as Partial<Record<SectionKey, boolean>>) }
      renderWords()
      renderSections()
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
      .set({ highlightWords: words, hiddenSections: sections })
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
