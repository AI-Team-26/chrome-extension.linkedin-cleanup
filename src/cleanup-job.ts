// Content script for LinkedIn job pages. It expands the job description
// by clicking the "more" button inside the "About the job" section only,
// highlights the "About the job" section and the user's chosen words inside it,
// and hides the annoying boxes (see hideBoxRules) behind a tiny red HIDDEN text,
// unless the user turned that box off in the Options page.
// With DEBUG on, boxes that would be hidden get a red border instead.

import {
  DEBUG,
  colors,
  ABOUT_THE_JOB,
  ABOUT_THE_JOB_PARENT_BOX_LEVEL,
  jobsPathPrefix,
  hideBoxTextFontSize,
  jobDescriptionPadding,
  jobDescriptionRadius,
  hideBoxRules,
  defaultHighlightWords,
  hiddenBoxDefaults,
  type BoxKey,
} from "./constants"
import { highlightWords, unhighlightWords } from "./highlight-words"

// Saved settings, replaced by the stored values once storage is read.
let highlightWordList = defaultHighlightWords
let hiddenBoxes: Record<BoxKey, boolean> = { ...hiddenBoxDefaults }

export type AboutTheJobSection = { heading: HTMLElement; section: HTMLDivElement }

function cleanUpJobPage(): void {
  if (!location.pathname.startsWith(jobsPathPrefix)) return
  const found = findAboutTheJob(document)
  if (found) {
    expandJobDescription(found)
    highlightJobDescription(found)
    highlightWords(found.section, highlightWordList)
  }
  hideBoxes()
}

// Extension first run
cleanUpJobPage()

// LinkedIn swaps content without page reloads, so watch for new nodes and text changes.
new MutationObserver(cleanUpJobPage).observe(document.body, { childList: true, subtree: true, characterData: true })

// The "About the job" title is an H2 or P; the section box is N parents above it.
// This scans every H2 and P on the page, so callers should find once and share the result.
export function findAboutTheJob(root: ParentNode): AboutTheJobSection | null {
  for (const heading of root.querySelectorAll<HTMLElement>("h2, p")) {
    if (heading.textContent?.trim() !== ABOUT_THE_JOB) continue
    let section: HTMLElement | null = heading
    for (let level = 0; level < ABOUT_THE_JOB_PARENT_BOX_LEVEL && section; level++) section = section.parentElement
    if (section instanceof HTMLDivElement) return { heading, section }
  }
  return null
}

export function expandJobDescription(found: AboutTheJobSection): void {
  for (const button of found.section.querySelectorAll("button")) {
    if (button.dataset.expandClicked) continue
    const hasMore = Array.from(button.querySelectorAll("span")).some((span) =>
      /more$/.test(span.textContent?.trim() ?? ""),
    )
    if (hasMore) {
      // Flag before clicking: the click changes the DOM and re-triggers the observer.
      button.dataset.expandClicked = "true"
      button.click()
    }
  }
}

// Highlight the "About the job" heading and the section box around it.
export function highlightJobDescription(found: AboutTheJobSection): void {
  found.heading.style.color = colors.highlight
  found.section.style.backgroundColor = colors.jobDescriptionBackground
  found.section.style.border = colors.jobDescriptionBorder
  found.section.style.borderRadius = jobDescriptionRadius
  found.section.style.padding = jobDescriptionPadding
}

// Hide a box and put a tiny centered HIDDEN text in its place, or bring the box
// back when the setting got turned off. Click the text to show or hide the box.
function setHidden(el: HTMLElement, hidden: boolean): void {
  if (DEBUG) {
    el.style.border = hidden ? colors.debugBorder : ""
    return
  }
  // The observer runs again on every DOM change, so only react to a real change.
  if (hidden === (el.dataset.hidden === "true")) return
  if (!hidden) {
    const marker = el.previousElementSibling
    if (marker instanceof HTMLElement && marker.dataset.hiddenMarker) marker.remove()
    delete el.dataset.hidden
    el.style.display = ""
    return
  }
  const marker = document.createElement("div")
  marker.dataset.hiddenMarker = "true"
  marker.textContent = "HIDDEN"
  marker.style.color = colors.hideBoxText
  marker.style.fontSize = hideBoxTextFontSize
  marker.style.textAlign = "center"
  marker.style.cursor = "pointer"
  marker.addEventListener("click", () => {
    el.style.display = el.style.display === "none" ? "" : "none"
  })
  el.dataset.hidden = "true"
  el.style.display = "none"
  el.before(marker)
}

// Hide the boxes listed in hideBoxRules that the user keeps enabled, and show
// the ones whose rule got turned off. For each rule, only the innermost matching
// element counts, so a big container holding the same text is left alone.
// Only a div is touched, so a shallow match can never take out body or html.
export function hideBoxes(root: ParentNode = document, settings: Record<BoxKey, boolean> = hiddenBoxes): void {
  for (const rule of hideBoxRules) {
    const matches = Array.from(root.querySelectorAll<HTMLElement>(rule.selector)).filter((el) => {
      const text = el.textContent?.trim() ?? ""
      return rule.atStart ? text.startsWith(rule.text) : text.includes(rule.text)
    })
    for (const el of matches) {
      if (matches.some((other) => other !== el && el.contains(other))) continue
      let box: HTMLElement | null = el
      for (let level = 0; level < rule.parentLevel && box; level++) box = box.parentElement
      if (box instanceof HTMLDivElement) setHidden(box, settings[rule.key] !== false)
    }
  }
}

const settingsDefaults = { highlightWords: defaultHighlightWords, hiddenBoxes: hiddenBoxDefaults }

// Read every setting and apply it to the page. Missing keys fall back to the defaults.
function readSettings(): void {
  chrome.storage.sync.get(settingsDefaults).then((stored) => {
    highlightWordList = (stored.highlightWords as string[] | undefined) ?? defaultHighlightWords
    hiddenBoxes = { ...hiddenBoxDefaults, ...(stored.hiddenBoxes as Partial<Record<BoxKey, boolean>> | undefined) }
    // Remove the old marks so a changed word list is applied fresh.
    const section = findAboutTheJob(document)?.section
    if (section) unhighlightWords(section)
    cleanUpJobPage()
  })
}

readSettings()

// Saved edits apply live without a page reload.
chrome.storage.onChanged.addListener((changes, area) => {
  if (area === "sync" && (changes.highlightWords || changes.hiddenBoxes)) readSettings()
})
