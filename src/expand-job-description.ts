// Content script for LinkedIn job pages. It expands the job description
// by clicking the "more" button inside the "About the job" section only,
// highlights the "About the job" section,
// and hides the "See how you compare to ... applicants" box behind a tiny red REMOVED text.
// With DEBUG on, boxes that would be hidden get a red border instead.

import {
  DEBUG,
  colors,
  ABOUT_THE_JOB,
  aboutTheJobParentLevel,
  jobsPathPrefix,
  hideBoxTextFontSize,
  jobDescriptionPadding,
  jobDescriptionRadius,
  SEE_HOW_YOU_COMPARE,
  compareApplicantParentLevel,
} from "./constants"

// The "About the job" title is an H2 or P; the section box is aboutTheJobParentLevel parents above it.
function findAboutTheJob(root: ParentNode): { heading: HTMLElement; section: HTMLDivElement } | null {
  for (const heading of root.querySelectorAll<HTMLElement>("h2, p")) {
    if (heading.textContent?.trim().toLowerCase() !== ABOUT_THE_JOB) continue
    let section: HTMLElement | null = heading
    for (let level = 0; level < aboutTheJobParentLevel && section; level++) section = section.parentElement
    if (section instanceof HTMLDivElement) return { heading, section }
  }
  return null
}

export function expandJobDescription(root: ParentNode = document): void {
  const section = findAboutTheJob(root)?.section
  if (!section) return
  for (const button of section.querySelectorAll("button")) {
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

// Find the "About the job" heading and highlight the section box around it.
export function highlightJobDescription(root: ParentNode = document): void {
  const found = findAboutTheJob(root)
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

// Hide the box around the text that starts exactly with "See how you compare to ".
// The text is in a P element; the box is N parents above it.
// Only a div is hidden, so a shallow match can never take out body or html.
export function hideCompareApplicantsBox(root: ParentNode = document): void {
  for (const p of root.querySelectorAll("p")) {
    if (!p.textContent?.trim().startsWith(SEE_HOW_YOU_COMPARE)) continue
    let box: HTMLElement | null = p
    for (let level = 0; level < compareApplicantParentLevel && box; level++) box = box.parentElement
    if (box instanceof HTMLDivElement) hide(box)
  }
}

function cleanUpJobPages(): void {
  if (!location.pathname.startsWith(jobsPathPrefix)) return
  expandJobDescription()
  highlightJobDescription()
  hideCompareApplicantsBox()
}

cleanUpJobPages()

// LinkedIn swaps content without page reloads, so watch for new nodes and text changes.
new MutationObserver(cleanUpJobPages).observe(document.body, { childList: true, subtree: true, characterData: true })
