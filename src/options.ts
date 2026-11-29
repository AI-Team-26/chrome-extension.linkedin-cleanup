// Options page: edit the list of words highlighted in the job description and
// choose which boxes get hidden. Saving writes chrome.storage.sync, so open job
// pages pick the changes up live.

import { defaultHighlightWords, hideBoxRules, hiddenBoxDefaults, type BoxKey } from "./constants"

export function initOptions(): void {
  const list = document.querySelector<HTMLUListElement>("#word-list")
  const input = document.querySelector<HTMLInputElement>("#new-word")
  const addButton = document.querySelector<HTMLButtonElement>("#add-word")
  const boxList = document.querySelector<HTMLDivElement>("#box-list")
  const saveButton = document.querySelector<HTMLButtonElement>("#save-words")
  const status = document.querySelector<HTMLSpanElement>("#status")
  if (!list || !input || !addButton || !boxList || !saveButton || !status) return

  let words: string[] = []
  let boxes: Record<BoxKey, boolean> = { ...hiddenBoxDefaults }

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

  const renderBoxes = (): void => {
    clearStatus()
    boxList.innerHTML = ""
    for (const rule of hideBoxRules) {
      const label = document.createElement("label")
      const checkbox = document.createElement("input")
      checkbox.type = "checkbox"
      checkbox.checked = boxes[rule.key] !== false
      checkbox.addEventListener("change", () => {
        boxes = { ...boxes, [rule.key]: checkbox.checked }
        clearStatus()
      })
      label.append(checkbox, ` Hide the "${rule.text.trim()}" box`)
      boxList.append(label)
    }
  }

  chrome.storage.sync.get({ highlightWords: defaultHighlightWords, hiddenBoxes: hiddenBoxDefaults }).then((stored) => {
    words = stored.highlightWords as string[]
    boxes = { ...hiddenBoxDefaults, ...(stored.hiddenBoxes as Partial<Record<BoxKey, boolean>>) }
    renderWords()
    renderBoxes()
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
      .set({ highlightWords: words, hiddenBoxes: boxes })
      .then(() => {
        status.classList.remove("error")
        status.textContent = "Saved"
      })
      .catch(() => {
        status.classList.add("error")
        status.textContent = "Save failed"
      })
  })
}

initOptions()
