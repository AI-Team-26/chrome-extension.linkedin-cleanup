// Shared reader for the settings kept in chrome.storage.sync. Every setting has
// a default in constants.ts, so a stored object saved before a new setting
// existed still gets a value for it.

import {
  defaultBadWords,
  defaultGoodWords,
  hiddenSectionDefaults,
  jobDescriptionDefaults,
  type JobDescriptionKey,
  type SectionKey,
} from "./constants"

export type Settings = {
  goodWords: string[]
  badWords: string[]
  hiddenSections: Record<SectionKey, boolean>
  jobDescription: Record<JobDescriptionKey, boolean>
}

// Reads every setting, fills in the defaults and calls back once.
export function getSettings(callback: (settings: Settings) => void): void {
  // Array form: Chrome returns only the keys that exist, so an absent word
  // list comes back as undefined and the fallbacks below apply.
  void chrome.storage.sync
    .get<Partial<Settings> & { highlightWords?: string[] }>([
      "goodWords",
      "badWords",
      "highlightWords",
      "hiddenSections",
      "jobDescription",
    ])
    .then((stored) => {
      callback({
        // Copies, so callers may edit their lists without touching the shared defaults.
        // A list saved before the Good/Bad split counts as Good.
        goodWords: [...(stored.goodWords ?? stored.highlightWords ?? defaultGoodWords)],
        badWords: [...(stored.badWords ?? defaultBadWords)],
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
