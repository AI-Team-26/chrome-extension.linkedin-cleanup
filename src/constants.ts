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

// TODO: settings "debug" = true
export const DEBUG = false

export const jobDescriptionRadius = "5px"
export const jobDescriptionPadding = "5px"
export const jobsPathPrefix = "/jobs/"

export const ABOUT_THE_JOB = "About the job"
export const ABOUT_THE_JOB_PARENT_BOX_LEVEL = 2 // The box to remove is this many parents above it.

export const PROFILE_AND_RESUME = "Your profile and resume"
export const PROFILE_AND_RESUME_COMPONENT_KEY = "JobMatchRef_"
export const PROFILE_AND_RESUME_FONT_SIZE = "9pt"
export const PROFILE_AND_RESUME_PADDING = "3px"

// Each rule hides a box on the job page: find the innermost element matching
// the selector whose text matches, then hide the DIV that many parents above it.
export type HideBoxRule = { text: string; atStart: boolean; selector: string; parentLevel: number }

export const hideBoxRules: HideBoxRule[] = [
  { text: "See how you compare to ", atStart: true, selector: "p", parentLevel: 4 },
  // The innermost DIV holding this text is the parent box of the text element.
  { text: "Is this information helpful?", atStart: false, selector: "div", parentLevel: 0 },
  // The H2 title is two parents below the card box.
  { text: "Unlock hiring insights ", atStart: true, selector: "h2", parentLevel: 2 },
]
