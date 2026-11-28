// Content script for LinkedIn job pages. It expands the job description
// by clicking the "more" button (a button with a span ending in "more"),
// highlights the description text and its "About the job" heading,
// and removes the "See how you compare to over ... applicants" box.

import {
  ABOUT_THE_JOB,
  colors,
  jobDescriptionPadding,
  jobDescriptionRadius,
  jobsPathPrefix,
  SEE_HOW_YOU_COMPARE,
} from "./constants"

export function expandJobDescription(root: ParentNode = document): void {
  for (const button of root.querySelectorAll("button")) {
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

// Find the "About the job" heading and highlight the div that follows it.
export function highlightJobDescription(root: ParentNode = document): void {
  for (const div of root.querySelectorAll("div")) {
    const heading = Array.from(div.children).find(
      (child): child is HTMLElement =>
        child instanceof HTMLElement && child.textContent?.trim().toLowerCase() === ABOUT_THE_JOB,
    )
    if (!heading) continue
    heading.style.color = colors.highlight
    const description = div.nextElementSibling
    if (description instanceof HTMLDivElement) {
      description.style.backgroundColor = colors.jobDescriptionBackground
      description.style.border = colors.jobDescriptionBorder
      description.style.borderRadius = jobDescriptionRadius
      description.style.padding = jobDescriptionPadding
    }
  }
}

// Remove the box whose text starts exactly with "See how you compare to over".
// Matching divs are nested, so removing the first (outermost) match removes the whole box.
export function removeCompareApplicantsBox(root: ParentNode = document): void {
  for (const div of root.querySelectorAll("div")) {
    if (div.textContent?.trim().startsWith(SEE_HOW_YOU_COMPARE)) div.remove()
  }
}

function cleanUpJobPages(): void {
  if (!location.pathname.startsWith(jobsPathPrefix)) return
  expandJobDescription()
  highlightJobDescription()
  removeCompareApplicantsBox()
}

cleanUpJobPages()

// LinkedIn swaps content without page reloads, so watch for new nodes and text changes.
new MutationObserver(cleanUpJobPages).observe(document.body, { childList: true, subtree: true, characterData: true })
