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

// Everything one cleanup pass needs from the page.
export type JobPageScan = {
  aboutTheJob: AboutTheJob | null
  boxesToHide: HTMLDivElement[]
  profileBoxes: HTMLElement[]
}

// One selector covering every element whose text the cleanup checks: the "About the job"
// heading (H2 or P) and the elements named by hideBoxRules.
const scanSelector = ["h2", "p", ...hideBoxRules.map((rule) => rule.selector)].join(", ")

// A plain tag selector is compared by tag name in the scan loop: calling matches()
// on every element of the page costs more than the scan itself.
const ruleTags = hideBoxRules.map((rule) => (/^[a-z]+$/i.test(rule.selector) ? rule.selector.toUpperCase() : null))

// Read the page text once: walk the text-relevant elements in a single loop and collect
// all cleanup targets. The profile-and-resume lookup needs no text, so it stays a plain query.
export function scanJobPage(root: ParentNode = document): JobPageScan {
  let aboutTheJob: AboutTheJob | null = null
  const ruleMatches: HTMLElement[][] = hideBoxRules.map(() => [])
  for (const el of root.querySelectorAll<HTMLElement>(scanSelector)) {
    const tag = el.tagName
    const text = el.textContent?.trim() ?? ""
    // The "About the job" title is an H2 or P; the section box is N parents above it.
    if (!aboutTheJob && (tag === "H2" || tag === "P") && text === ABOUT_THE_JOB) {
      let section: HTMLElement | null = el
      for (let level = 0; level < ABOUT_THE_JOB_PARENT_BOX_LEVEL && section; level++) section = section.parentElement
      if (section instanceof HTMLDivElement) aboutTheJob = { heading: el, section }
    }
    for (let i = 0; i < hideBoxRules.length; i++) {
      const rule = hideBoxRules[i]
      const matchesRule = ruleTags[i] ? tag === ruleTags[i] : el.matches(rule.selector)
      if (!matchesRule) continue
      if (rule.atStart ? text.startsWith(rule.text) : text.includes(rule.text)) ruleMatches[i].push(el)
    }
  }
  // Per rule, only the innermost matching element counts, so a big container
  // holding the same text is left alone. The box to hide is parentLevel parents above it.
  const boxesToHide: HTMLDivElement[] = []
  ruleMatches.forEach((matches, i) => {
    for (const el of matches) {
      if (matches.some((other) => other !== el && el.contains(other))) continue
      let box: HTMLElement | null = el
      for (let level = 0; level < hideBoxRules[i].parentLevel && box; level++) box = box.parentElement
      if (box instanceof HTMLDivElement) boxesToHide.push(box)
    }
  })
  const profileBoxes = Array.from(
    root.querySelectorAll<HTMLElement>(`[data-component-key^="${PROFILE_AND_RESUME_COMPONENT_KEY}"]`),
  )
  return { aboutTheJob, boxesToHide, profileBoxes }
}

export function expandJobDescription(found: AboutTheJob | null = scanJobPage(document).aboutTheJob): void {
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
export function highlightJobDescription(found: AboutTheJob | null = scanJobPage(document).aboutTheJob): void {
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

// Only a div is hidden, so a shallow match can never take out body or html.
function hideFoundBoxes(boxes: HTMLDivElement[]): void {
  for (const box of boxes) hide(box)
}

export function hideBoxes(root: ParentNode = document): void {
  hideFoundBoxes(scanJobPage(root).boxesToHide)
}

// Shrink the profile-and-resume boxes so they take less vertical space.
function shrinkProfileBoxes(boxes: HTMLElement[]): void {
  for (const box of boxes) {
    box.style.fontSize = PROFILE_AND_RESUME_FONT_SIZE
    box.style.padding = PROFILE_AND_RESUME_PADDING
  }
}

export function reduceProfileAndResumeBox(root: ParentNode = document): void {
  shrinkProfileBoxes(scanJobPage(root).profileBoxes)
}

function cleanUpJobPages(): void {
  if (!location.pathname.startsWith(jobsPathPrefix)) return
  const scan = scanJobPage(document)
  expandJobDescription(scan.aboutTheJob)
  highlightJobDescription(scan.aboutTheJob)
  hideFoundBoxes(scan.boxesToHide)
  shrinkProfileBoxes(scan.profileBoxes)
  if (scan.aboutTheJob) highlightWords(scan.aboutTheJob.section, highlightWordList)
}

cleanUpJobPages()

// Use a new word list: remove the old marks, then mark again.
function applyHighlightWordList(words: string[]): void {
  highlightWordList = words
  const section = scanJobPage(document).aboutTheJob?.section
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
