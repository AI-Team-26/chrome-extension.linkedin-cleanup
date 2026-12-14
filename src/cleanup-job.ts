// Content script for LinkedIn job pages. For the "About the job" section it
// expands the description (clicks the "more" button inside the section only),
// moves the section to the top, lets the description use the free space on the
// sides of the page and highlights the user's chosen words inside it; each
// action can be turned off in the Options page. It also hides the
// annoying sections (see hideSectionRules) behind a tiny red text naming the
// hidden section, unless the user turned that section off in the Options page.
// With DEBUG on, sections that would be hidden get a red border instead.

import {
  DEBUG,
  colors,
  ABOUT_THE_JOB,
  ABOUT_THE_JOB_PARENT_LEVEL,
  jobsPathPrefix,
  hiddenMarkerFontSize,
  jobDescriptionPadding,
  jobDescriptionRadius,
  hideSectionRules,
  hiddenSectionDefaults,
  columnContentSelector,
  type SectionKey,
} from "./constants"
import { highlightWords, unhighlightWords } from "./highlight-words"
import { onSettingsChanged, type Settings } from "./settings"

// Null until the stored settings are read: expanding and moving cannot be
// undone, so no cleanup runs before the real settings are known.
let settings: Settings | null = null

export type AboutTheJobSection = { heading: HTMLElement; section: HTMLDivElement }

function cleanUpJobPage(): void {
  if (!settings || !location.pathname.startsWith(jobsPathPrefix)) return
  const found = findAboutTheJob(document)
  if (found) {
    if (settings.jobDescription.expand) expandJobDescription(found)
    if (settings.jobDescription.moveToTop) moveJobDescriptionToTop(found)
    useWholePage(settings.jobDescription.wholePage, found)
    highlightJobDescription(found)
    if (settings.jobDescription.highlightWords) {
      // Bad first: a word present in both lists shows red.
      highlightWords(found.section, settings.badWords, colors.badWord)
      highlightWords(found.section, settings.goodWords, colors.goodWord)
    }
  }
  hideSections(document, settings.hiddenSections)
}

// LinkedIn swaps content without page reloads, so watch for new nodes and text changes.
new MutationObserver(cleanUpJobPage).observe(document.body, { childList: true, subtree: true, characterData: true })

// The "About the job" title is an H2 or P; the section starts N parents above it.
// This scans every H2 and P on the page, so callers should find once and share the result.
export function findAboutTheJob(root: ParentNode): AboutTheJobSection | null {
  for (const heading of root.querySelectorAll<HTMLElement>("h2, p")) {
    if (heading.textContent?.trim() !== ABOUT_THE_JOB) continue
    let section: HTMLElement | null = heading
    for (let level = 0; level < ABOUT_THE_JOB_PARENT_LEVEL && section; level++) section = section.parentElement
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

// Move the section to first place in the container that holds all the job
// page sections, so the description renders on top. The section sits inside
// wrappers that hold nothing else; the outermost of them is moved, so the
// section keeps its spacing. Turning the setting off later leaves the section
// where it is until the page reloads.
export function moveJobDescriptionToTop(found: AboutTheJobSection): void {
  let node: HTMLElement = found.section
  let parent = node.parentElement
  while (parent && parent !== document.body && parent.children.length === 1) {
    node = parent
    parent = node.parentElement
  }
  // Moving a node that is already first would still trigger the observer.
  if (parent && parent.firstElementChild !== node) parent.prepend(node)
}

// LinkedIn centers the job page in a box with a fixed max width, so on a wide
// screen a large part of the width stays unused on both sides. This gives that
// space to the job description: the description column and every box above it may
// use the full width, and the description column takes the space that is freed.
// The job list column keeps its size and stays visible. When the setting is off
// the styles are cleared again. The observer runs again on every DOM change, so
// the boxes keep the full width after a re-render.
export function useWholePage(enabled: boolean, found: AboutTheJobSection): void {
  const list = findJobListColumn(found.section)
  if (!list) return
  const row = list.parentElement
  const detail = row && Array.from(row.children).find((child) => child !== list && child.contains(found.section))
  if (!(detail instanceof HTMLElement)) return
  // The max width sits on the job page box, above the row that holds the two
  // columns, so a width set on the job description section alone would not help:
  // every box on the way up to the page body may use the full width.
  for (let box: HTMLElement | null = detail; box && box !== document.body; box = box.parentElement) {
    setStyle(box, "max-width", enabled ? "100%" : "")
  }
  // The description column takes the free space: grow, shrink if the space gets
  // small, and start from the width the column already has (grow, shrink, basis).
  setStyle(detail, "flex", enabled ? "1 1 auto" : "")
}

// The job description column is the column that leads to the job description. The
// other column of the pair is the job list. A page that shows a single job has one
// column only, so nothing is returned and the page is left alone.
export function findJobListColumn(jobDescriptionSection: HTMLElement): HTMLElement | null {
  for (
    let node: HTMLElement | null = jobDescriptionSection;
    node && node !== document.body;
    node = node.parentElement
  ) {
    const parent = node.parentElement
    if (!parent) break
    const list = Array.from(parent.children).find(
      (child) => child !== node && child.querySelector(columnContentSelector),
    )
    if (list instanceof HTMLElement) return list
  }
  return null
}

// An empty value clears the inline style again.
function setStyle(el: HTMLElement, name: string, value: string): void {
  if (value) el.style.setProperty(name, value, "important")
  else el.style.removeProperty(name)
}

// Highlight the "About the job" heading and the section around it.
export function highlightJobDescription(found: AboutTheJobSection): void {
  found.heading.style.color = colors.highlight
  found.section.style.backgroundColor = colors.jobDescriptionBackground
  found.section.style.border = colors.jobDescriptionBorder
  found.section.style.borderRadius = jobDescriptionRadius
  found.section.style.padding = jobDescriptionPadding
}

// Hide a section and put the section name in parentheses in its place, or bring
// the section back when the setting got turned off. Click the text to toggle it.
function setHidden(el: HTMLElement, hidden: boolean, label: string): void {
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
  marker.textContent = `(${label})`
  marker.style.color = colors.hiddenMarker
  marker.style.fontSize = hiddenMarkerFontSize
  marker.style.textAlign = "center"
  marker.style.cursor = "pointer"
  marker.addEventListener("click", () => {
    el.style.display = el.style.display === "none" ? "" : "none"
  })
  el.dataset.hidden = "true"
  el.style.display = "none"
  el.before(marker)
}

// Hide the sections listed in hideSectionRules that the user keeps enabled, and
// show the ones whose rule got turned off. For each rule, only the innermost
// matching element counts, so a big container holding the same text is left alone.
// Only a div is touched, so a shallow match can never take out body or html.
export function hideSections(
  root: ParentNode = document,
  settings: Partial<Record<SectionKey, boolean>> = hiddenSectionDefaults,
): void {
  for (const rule of hideSectionRules) {
    const matches = Array.from(root.querySelectorAll<HTMLElement>(rule.selector)).filter((el) =>
      (el.textContent?.trim() ?? "").startsWith(rule.text),
    )
    for (const el of matches) {
      if (matches.some((other) => other !== el && el.contains(other))) continue
      let section: HTMLElement | null = el
      for (let level = 0; level < rule.parentLevel && section; level++) section = section.parentElement
      if (section instanceof HTMLDivElement) setHidden(section, settings[rule.key] !== false, rule.label)
    }
  }
}

// Apply the settings to the page, first read and live edits alike.
onSettingsChanged((next) => {
  settings = next
  // Remove the old marks so a changed word list is applied fresh.
  const section = findAboutTheJob(document)?.section
  if (section) unhighlightWords(section)
  cleanUpJobPage()
})
