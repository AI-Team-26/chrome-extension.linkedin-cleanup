// Colors and page texts used to clean up LinkedIn job pages.

export const colors = {
  jobDescriptionBackground: "#fffff0",
  jobDescriptionBorder: "2px solid #d13100",
  highlight: "#d13100",
  debugBorder: "2px solid red",
  hideBoxText: "#d13100",
}

export const hideBoxTextFontSize = "8pt"

// TODO: settings "debug" = true
export const DEBUG = false

export const jobDescriptionRadius = "5px"
export const jobDescriptionPadding = "5px"
export const jobsPathPrefix = "/jobs/"

export const ABOUT_THE_JOB = "About the job"
export const ABOUT_THE_JOB_PARENT_BOX_LEVEL = 2 // The box to remove is this many parents above it.

export const SEE_HOW_YOU_COMPARE = "See how you compare to "
export const SEE_HOW_YOU_COMPARE_PARENT_BOX_LEVEL = 4 // The box to remove is this many parents above it.

export const IS_THIS_INFORMATION_HELPFUL = "Is this information helpful?"

export const PROFILE_AND_RESUME = "Your profile and resume"

// Each rule hides a box on the job page: find the innermost element matching
// the selector whose text matches, then hide the DIV that many parents above it.
export type HideBoxRule = { text: string; atStart: boolean; selector: string; parentLevel: number }

export const hideBoxRules: HideBoxRule[] = [
  { text: SEE_HOW_YOU_COMPARE, atStart: true, selector: "p", parentLevel: SEE_HOW_YOU_COMPARE_PARENT_BOX_LEVEL },
  // The innermost DIV holding this text is the parent box of the text element.
  { text: IS_THIS_INFORMATION_HELPFUL, atStart: false, selector: "div", parentLevel: 0 },
]
