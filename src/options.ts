// Options page: edit the list of words highlighted in the job description.
// Saving writes chrome.storage.sync, so open job pages pick the list up live.

import { defaultHighlightWords } from "./constants"

export function initOptions(): void {
  const list = document.querySelector<HTMLUListElement>("#word-list")
  const input = document.querySelector<HTMLInputElement>("#new-word")
  const addButton = document.querySelector<HTMLButtonElement>("#add-word")
  const saveButton = document.querySelector<HTMLButtonElement>("#save-words")
  const status = document.querySelector<HTMLSpanElement>("#status")
  if (!list || !input || !addButton || !saveButton || !status) return

  let words: string[] = []

  const render = (): void => {
    // The shown list changed, so any earlier save result no longer applies.
    status.textContent = ""
    list.innerHTML = ""
    for (const word of words) {
      const item = document.createElement("li")
      item.textContent = word
      const remove = document.createElement("button")
      remove.textContent = "❌"
      remove.setAttribute("aria-label", `Remove ${word}`)
      remove.addEventListener("click", () => {
        words = words.filter((other) => other !== word)
        render()
      })
      item.append(remove)
      list.append(item)
    }
  }

  chrome.storage.sync.get({ highlightWords: defaultHighlightWords }).then((stored) => {
    words = stored.highlightWords as string[]
    render()
  })

  addButton.addEventListener("click", () => {
    const word = input.value.trim()
    // Matching is case-insensitive, so the same word in another case is a duplicate.
    if (!word || words.some((other) => other.toLowerCase() === word.toLowerCase())) return
    words.push(word)
    input.value = ""
    render()
  })

  saveButton.addEventListener("click", () => {
    chrome.storage.sync
      .set({ highlightWords: words })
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
