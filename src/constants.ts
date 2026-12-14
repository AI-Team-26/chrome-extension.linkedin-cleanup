// Colors and page texts used to clean up LinkedIn job pages.

export const colors = {
  jobDescriptionBackground: "#fffff0",
  jobDescriptionBorder: "2px solid #d13100",
  highlight: "#d13100",
  goodWord: "#0a8a3a",
  badWord: "#d13100",
  debugBorder: "2px solid red",
  hiddenMarker: "#d13100",
}

export const hiddenMarkerFontSize = "8pt"

// Words highlighted in the job description until the user saves their own lists.
export const defaultGoodWords = ["Java", ".net", "Rust", "Oracle", "C++"]
export const defaultBadWords: string[] = []

// Set "DEBUG" = true to mark the sections instead of hiding them
export const DEBUG = false

// What the extension does with the "About the job" section. Every action is on
// until the user turns it off in the Options page.
export type JobDescriptionKey = "expand" | "moveToTop" | "highlightWords" | "wholePage"

export const jobDescriptionDefaults: Record<JobDescriptionKey, boolean> = {
  expand: true,
  moveToTop: true,
  highlightWords: true,
  wholePage: true,
}

export const jobDescriptionOptions: { key: JobDescriptionKey; label: string }[] = [
  { key: "expand", label: "Expand job description" },
  { key: "moveToTop", label: "Move job description to the top" },
  { key: "highlightWords", label: "Highlight words in the job description" },
  { key: "wholePage", label: "Use the whole page width for the job description" },
]

export const jobDescriptionRadius = "5px"
export const jobDescriptionPadding = "5px"
export const jobsPathPrefix = "/jobs/"

// LinkedIn mounts the content of every column of the job page inside a box like
// this one: the rows are only built when they come on screen. Both the job list
// column and the job description column hold one. The component type is the
// marker LinkedIn uses for its own code; the test id is kept for saved pages that
// do not carry it.
export const columnContentSelector = '[data-component-type="LazyColumn"], [data-testid="lazy-column"]'

export const ABOUT_THE_JOB = "About the job"
export const ABOUT_THE_JOB_PARENT_LEVEL = 2 // The section starts this many parents above its heading.

// The job page is a main container holding one section after another.
// Each rule finds a section by its text: take the innermost element matching the
// selector whose text starts with the rule text, then the section is that many
// parents above it.
export type SectionKey = "compareApplicants" | "profileAndResume" | "hiringInsights" | "recentHiringTrends"

export type HideSectionRule = {
  key: SectionKey
  label: string
  text: string
  selector: string
  parentLevel: number
}

// Every section is hidden unless the user turns it off in the Options page.
export const hiddenSectionDefaults: Record<SectionKey, boolean> = {
  compareApplicants: true,
  profileAndResume: true,
  hiringInsights: true,
  recentHiringTrends: true,
}

export const hideSectionRules: HideSectionRule[] = [
  {
    key: "compareApplicants",
    label: "Compare to other applicants",
    text: "See how you compare to ",
    selector: "p",
    parentLevel: 5,
  },
  {
    key: "profileAndResume",
    label: "Your profile and resume",
    text: "Your profile and resume ",
    selector: "div",
    parentLevel: 7,
  },
  {
    key: "hiringInsights",
    label: "Unlock hiring insights",
    text: "Unlock hiring insights ",
    selector: "h2",
    parentLevel: 5,
  },
  {
    key: "recentHiringTrends",
    label: "Recent hiring trends",
    // No trailing space: the company name may sit in a child element, without a space before it.
    text: "See recent hiring trends",
    selector: "p",
    parentLevel: 5,
  },
]
