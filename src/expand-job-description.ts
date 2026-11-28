// Content script for LinkedIn job pages. It expands the job description
// by clicking the "more" button inside the "About the job" section only,
// highlights the "About the job" section and the user's chosen words inside it,
// and hides annoying boxes (see hideBoxRules) behind a tiny red HIDDEN text.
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
  PROFILE_AND_RESUME_COMPONENT_KEY,
  PROFILE_AND_RESUME_FONT_SIZE,
  PROFILE_AND_RESUME_PADDING,
} from "./constants"
import { highlightWords, unhighlightWords } from "./highlight-words"

// The words to highlight; replaced by the user's saved list once storage is read.
let highlightWordList = defaultHighlightWords

export type AboutTheJob = { heading: HTMLElement; section: HTMLDivElement }

// The "About the job" title is an H2 or P; the section box is N parents above it.
// This scans every H2 and P on the page, so callers should find once and share the result.
function findAboutTheJob(root: ParentNode): AboutTheJob | null {
  for (const heading of root.querySelectorAll<HTMLElement>("h2, p")) {
    if (heading.textContent?.trim() !== ABOUT_THE_JOB) continue
    let section: HTMLElement | null = heading
    for (let level = 0; level < ABOUT_THE_JOB_PARENT_BOX_LEVEL && section; level++) section = section.parentElement
    if (section instanceof HTMLDivElement) return { heading, section }
  }
  return null
}

export function expandJobDescription(found: AboutTheJob | null = findAboutTheJob(document)): void {
  if (!found) return
  for (const button of found.section.querySelectorAll("button")) {
    if (button.dataset.expandClicked) continue
    const hasMore = Array.from(button.querySelectorAll("span")).some((span) =>
      /more$/i.test(span.textContent?.trim() ?? ""),
    )
    if (hasMore) {
      // Flag before clicking: the click changes the DOM and re-triggers the observer.
      button.dataset.expandClicked = "true"
      button.click()
    }
  }
}

// Highlight the "About the job" heading and the section box around it.
export function highlightJobDescription(found: AboutTheJob | null = findAboutTheJob(document)): void {
  if (!found) return
  found.heading.style.color = colors.highlight
  found.section.style.backgroundColor = colors.jobDescriptionBackground
  found.section.style.border = colors.jobDescriptionBorder
  found.section.style.borderRadius = jobDescriptionRadius
  found.section.style.padding = jobDescriptionPadding
}

// Hide the element and put a tiny HIDDEN text in its place, centered.
// Click the text to show or hide the element.
function hide(el: HTMLElement): void {
  if (DEBUG) {
    el.style.border = colors.debugBorder
    return
  }
  // The observer runs again on every DOM change and the hidden text still matches.
  if (el.dataset.hidden) return
  el.dataset.hidden = "true"
  const marker = document.createElement("div")
  marker.textContent = "HIDDEN"
  marker.style.color = colors.hideBoxText
  marker.style.fontSize = hideBoxTextFontSize
  marker.style.textAlign = "center"
  marker.style.cursor = "pointer"
  marker.addEventListener("click", () => {
    el.style.display = el.style.display === "none" ? "" : "none"
  })
  el.style.display = "none"
  el.before(marker)
}

// Hide the boxes listed in hideBoxRules. For each rule, only the innermost
// matching element counts, so a big container holding the same text is left alone.
// Only a div is hidden, so a shallow match can never take out body or html.
export function hideBoxes(root: ParentNode = document): void {
  for (const rule of hideBoxRules) {
    const matches = Array.from(root.querySelectorAll<HTMLElement>(rule.selector)).filter((el) => {
      const text = el.textContent?.trim() ?? ""
      return rule.atStart ? text.startsWith(rule.text) : text.includes(rule.text)
    })
    for (const el of matches) {
      if (matches.some((other) => other !== el && el.contains(other))) continue
      let box: HTMLElement | null = el
      for (let level = 0; level < rule.parentLevel && box; level++) box = box.parentElement
      if (box instanceof HTMLDivElement) hide(box)
    }
  }
}

// Shrink the profile-and-resume box so it takes less vertical space.
export function reduceProfileAndResumeBox(root: ParentNode = document): void {
  for (const div of root.querySelectorAll<HTMLDivElement>(
    `[data-component-key^="${PROFILE_AND_RESUME_COMPONENT_KEY}"]`,
  )) {
    div.style.fontSize = PROFILE_AND_RESUME_FONT_SIZE
    div.style.padding = PROFILE_AND_RESUME_PADDING
  }
}

function cleanUpJobPages(): void {
  if (!location.pathname.startsWith(jobsPathPrefix)) return
  const found = findAboutTheJob(document)
  expandJobDescription(found)
  highlightJobDescription(found)
  hideBoxes()
  reduceProfileAndResumeBox()
  if (found) highlightWords(found.section, highlightWordList)
}

cleanUpJobPages()

// Use a new word list: remove the old marks, then mark again.
function applyHighlightWordList(words: string[]): void {
  highlightWordList = words
  const section = findAboutTheJob(document)?.section
  if (section) unhighlightWords(section)
  cleanUpJobPages()
}

chrome.storage.sync.get({ highlightWords: defaultHighlightWords }).then((stored) => {
  applyHighlightWordList(stored.highlightWords as string[])
})

// Saved edits apply live without a page reload.
chrome.storage.onChanged.addListener((changes, area) => {
  if (area !== "sync" || !changes.highlightWords) return
  applyHighlightWordList((changes.highlightWords.newValue as string[] | undefined) ?? defaultHighlightWords)
})

// LinkedIn swaps content without page reloads, so watch for new nodes and text changes.
new MutationObserver(cleanUpJobPages).observe(document.body, { childList: true, subtree: true, characterData: true })
