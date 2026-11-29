// Colors and page texts used to clean up LinkedIn job pages.

export const colors = {
  jobDescriptionBackground: "#fffff0",
  jobDescriptionBorder: "2px solid #d13100",
  highlight: "#d13100",
  debugBorder: "2px solid red",
  hideBoxText: "#d13100",
}

export const hideBoxTextFontSize = "8pt"

// Words highlighted in the job description until the user saves their own list.
export const defaultHighlightWords = ["Java", ".net", "Rust", "Oracle", "C++"]

// Set "DEBUG" = true to highlight boxes instead of hide
export const DEBUG = false

export const jobDescriptionRadius = "5px"
export const jobDescriptionPadding = "5px"
export const jobsPathPrefix = "/jobs/"

export const ABOUT_THE_JOB = "About the job"
export const ABOUT_THE_JOB_PARENT_BOX_LEVEL = 2 // The box to remove is this many parents above it.

// Each rule hides a box on the job page: find the innermost element matching
// the selector whose text matches, then hide the DIV that many parents above it.
export type BoxKey = "compareApplicants" | "profileAndResume" | "helpfulInfo" | "hiringInsights"

export type HideBoxRule = { key: BoxKey; text: string; atStart: boolean; selector: string; parentLevel: number }

// A box is hidden unless the user turns it off in the Options page.
export const hiddenBoxDefaults: Record<BoxKey, boolean> = {
  compareApplicants: true,
  profileAndResume: true,
  helpfulInfo: true,
  hiringInsights: true,
}

export const hideBoxRules: HideBoxRule[] = [
  { key: "compareApplicants", text: "See how you compare to ", atStart: true, selector: "p", parentLevel: 4 },
  { key: "profileAndResume", text: "Your profile and resume ", atStart: true, selector: "div", parentLevel: 7 },
  { key: "helpfulInfo", text: "Is this information helpful?", atStart: false, selector: "div", parentLevel: 0 },
  { key: "hiringInsights", text: "Unlock hiring insights ", atStart: true, selector: "h2", parentLevel: 3 },
]
