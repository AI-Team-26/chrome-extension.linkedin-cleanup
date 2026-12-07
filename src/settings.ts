// Shared reader for the settings kept in chrome.storage.sync. Every setting has
// a default in constants.ts, so a stored object saved before a new setting
// existed still gets a value for it.

import {
  defaultHighlightWords,
  hiddenSectionDefaults,
  jobDescriptionDefaults,
  type JobDescriptionKey,
  type SectionKey,
} from "./constants"

export type Settings = {
  highlightWords: string[]
  hiddenSections: Record<SectionKey, boolean>
  jobDescription: Record<JobDescriptionKey, boolean>
}

const defaults: Settings = {
  highlightWords: defaultHighlightWords,
  hiddenSections: hiddenSectionDefaults,
  jobDescription: jobDescriptionDefaults,
}

// Reads every setting, fills in the defaults and calls back once.
export function getSettings(callback: (settings: Settings) => void): void {
  // Partial: a stored object can miss a key, and old data can miss a whole group.
  void chrome.storage.sync.get<Partial<Settings>>(defaults).then((stored) => {
    callback({
      // A copy, so callers may edit their list without touching the shared default.
      highlightWords: [...(stored.highlightWords ?? defaultHighlightWords)],
      // Merged one level deep: a stored object can miss a key added later.
      hiddenSections: { ...hiddenSectionDefaults, ...stored.hiddenSections },
      jobDescription: { ...jobDescriptionDefaults, ...stored.jobDescription },
    })
  })
}

// Calls back right after the first read, then on every change in sync storage,
// so a new setting group needs no listener change.
export function onSettingsChanged(callback: (settings: Settings) => void): void {
  chrome.storage.onChanged.addListener((_changes, area) => {
    if (area === "sync") getSettings(callback)
  })
  getSettings(callback)
}
