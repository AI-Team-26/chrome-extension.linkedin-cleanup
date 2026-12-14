import { beforeEach, describe, expect, it, vi } from "vitest"

const MORE_BUTTON_HTML =
  '<button type="button" aria-hidden="true" data-testid="expandable-text-button" style="--ekfkay: var(--ekffr); inset-inline-start: 246.25px; display: inline-block;"><span style="white-space: nowrap;"><span><span class="ekfewa">…</span><span> more</span></span></span></button>'

// DEBUG is a const, so tests control it through a mock of the constants module.
const mock = vi.hoisted(() => ({ debug: false }))
vi.mock("../src/constants", async (importOriginal) => ({
  ...(await importOriginal<typeof import("../src/constants")>()),
  get DEBUG() {
    return mock.debug
  },
}))
import {
  colors,
  hideSectionRules,
  hiddenMarkerFontSize,
  hiddenSectionDefaults,
  jobDescriptionPadding,
  jobDescriptionRadius,
} from "../src/constants"
import {
  expandJobDescription,
  findAboutTheJob,
  findJobListColumn,
  highlightJobDescription,
  hideSections,
  moveJobDescriptionToTop,
  useWholePage,
} from "../src/cleanup-job"

function countClicks(button: HTMLElement): () => number {
  let clicks = 0
  button.addEventListener("click", () => clicks++)
  return () => clicks
}

describe("expandJobDescription", () => {
  beforeEach(() => {
    document.body.innerHTML = ""
  })

  // The more button only counts when it is inside the section, two levels above the heading.
  function pageWithDescription(buttons: string, outside = ""): void {
    document.body.innerHTML = `<div id="section"><div><h2>About the job</h2></div>${buttons}</div>${outside}`
  }

  it("clicks a button whose span says more", () => {
    pageWithDescription(MORE_BUTTON_HTML)
    const clicks = countClicks(document.querySelector("button")!)
    expandJobDescription(findAboutTheJob(document)!)
    expect(clicks()).toBe(1)
  })

  it("clicks each button only once", () => {
    pageWithDescription(MORE_BUTTON_HTML)
    const clicks = countClicks(document.querySelector("button")!)
    expandJobDescription(findAboutTheJob(document)!)
    expandJobDescription(findAboutTheJob(document)!)
    expect(clicks()).toBe(1)
  })

  it("leaves other buttons alone", () => {
    pageWithDescription(`
            <button>more</button>
            ${MORE_BUTTON_HTML.replace(" more", " less")}
            ${MORE_BUTTON_HTML.replace(" more", " moreover")}
            ${MORE_BUTTON_HTML.replace(" more", " More")}
        `)
    const counters = Array.from(document.querySelectorAll("button")).map(countClicks)
    expandJobDescription(findAboutTheJob(document)!)
    for (const clicks of counters) {
      expect(clicks()).toBe(0)
    }
  })

  it("ignores more buttons outside the About the job section", () => {
    pageWithDescription("<p>Text</p>", `<div id="outside">${MORE_BUTTON_HTML}</div>`)
    const clicks = countClicks(document.querySelector("#outside button")!)
    expandJobDescription(findAboutTheJob(document)!)
    expect(clicks()).toBe(0)
  })

  it("finds no section when the page has no About the job heading", () => {
    document.body.innerHTML = MORE_BUTTON_HTML
    expect(findAboutTheJob(document)).toBeNull()
  })
})

describe("highlightJobDescription", () => {
  beforeEach(() => {
    document.body.innerHTML = ""
  })

  it("styles the section and the heading", () => {
    document.body.innerHTML = "<div id=section><div><h2>About the job</h2></div><div>We are looking for...</div></div>"
    highlightJobDescription(findAboutTheJob(document)!)
    const heading = document.querySelector("h2")!
    const section = document.getElementById("section")!
    expect(heading.style.color).toBe(colors.highlight)
    expect(section.style.backgroundColor).toBe(colors.jobDescriptionBackground)
    expect(section.style.border).toBe(colors.jobDescriptionBorder)
    expect(section.style.borderRadius).toBe(jobDescriptionRadius)
    expect(section.style.padding).toBe(jobDescriptionPadding)
  })

  it("works when the heading is a P element", () => {
    document.body.innerHTML = "<div id=section><div><p>About the job</p></div><div>Text</div></div>"
    highlightJobDescription(findAboutTheJob(document)!)
    expect(document.getElementById("section")!.style.border).toBe(colors.jobDescriptionBorder)
  })

  it("finds no section for other headings", () => {
    document.body.innerHTML = "<div><div><h2>Other section</h2></div><div>Text</div></div>"
    expect(findAboutTheJob(document)).toBeNull()
  })

  it("finds no section when there is no div two levels above the heading", () => {
    document.body.innerHTML = "<div><h2>About the job</h2></div>"
    expect(findAboutTheJob(document)).toBeNull()
  })

  it("styles the section even when the description is not loaded yet", () => {
    document.body.innerHTML = "<div id=section><div><h2>About the job</h2></div></div>"
    highlightJobDescription(findAboutTheJob(document)!)
    expect(document.querySelector("h2")!.style.color).toBe(colors.highlight)
    expect(document.getElementById("section")!.style.border).toBe(colors.jobDescriptionBorder)
  })
})

describe("moveJobDescriptionToTop", () => {
  beforeEach(() => {
    document.body.innerHTML = ""
  })

  const ABOUT = '<div id="section"><div><h2>About the job</h2></div><p>Text</p></div>'

  it("moves the outermost only-child wrapper to first place among the other sections", () => {
    document.body.innerHTML = `<div id="page"><div id="other">Other section</div><div id="wrapper">${ABOUT}</div></div>`
    moveJobDescriptionToTop(findAboutTheJob(document)!)
    const page = document.getElementById("page")!
    expect(page.firstElementChild!.id).toBe("wrapper")
    expect(document.getElementById("section")!.parentElement!.id).toBe("wrapper")
  })

  it("moves the section itself when its parent holds several sections", () => {
    document.body.innerHTML = `<div id="page"><div id="other">Other section</div>${ABOUT}</div>`
    moveJobDescriptionToTop(findAboutTheJob(document)!)
    expect(document.getElementById("page")!.firstElementChild!.id).toBe("section")
  })

  it("does not touch the DOM when the wrapper is already first", () => {
    document.body.innerHTML = `<div id="page"><div id="wrapper">${ABOUT}</div><div id="other">Other</div></div>`
    const page = document.getElementById("page")!
    const prepend = vi.spyOn(page, "prepend")
    moveJobDescriptionToTop(findAboutTheJob(document)!)
    expect(prepend).not.toHaveBeenCalled()
  })

  it("leaves a section that is the only child of body alone", () => {
    document.body.innerHTML = ABOUT
    moveJobDescriptionToTop(findAboutTheJob(document)!)
    expect(document.body.firstElementChild!.id).toBe("section")
  })
})

describe("sharing one found section", () => {
  beforeEach(() => {
    document.body.innerHTML = ""
  })

  it("uses the passed section even when it is not in the document", () => {
    const section = document.createElement("div")
    section.innerHTML = `<div><h2>About the job</h2></div>${MORE_BUTTON_HTML}`
    const heading = section.querySelector<HTMLElement>("h2")!
    const clicks = countClicks(section.querySelector("button")!)
    expandJobDescription({ heading, section })
    highlightJobDescription({ heading, section })
    expect(clicks()).toBe(1)
    expect(heading.style.color).toBe(colors.highlight)
    expect(section.style.border).toBe(colors.jobDescriptionBorder)
  })
})

describe("hideSections: compare applicants section", () => {
  const TEXT = "See how you compare to over 100 other applicants"
  const PARENT_LEVEL = hideSectionRules.find((rule) => rule.key === "compareApplicants")!.parentLevel

  beforeEach(() => {
    document.body.innerHTML = ""
    mock.debug = false
  })

  // The card text is in a P; the section to hide is PARENT_LEVEL parents above it.
  // Build that structure from the rule so the tests follow level changes.
  function sectionWithText(text: string, id = "section", extra = ""): string {
    let inner = `<p>${text}</p>`
    for (let level = 1; level < PARENT_LEVEL; level++) inner = `<div>${inner}</div>`
    return `<div id="${id}">${inner}${extra}</div>`
  }

  function pageWithSection(inner: string): void {
    document.body.innerHTML = `<div id="page">${inner}</div>`
  }

  function markerOf(section: HTMLElement): HTMLElement {
    return section.previousElementSibling as HTMLElement
  }

  it("hides the section above the P and puts its name in parentheses in its place", () => {
    pageWithSection(sectionWithText(TEXT, "section", "<button>Try Premium</button>"))
    hideSections()
    const section = document.getElementById("section")!
    expect(section.style.display).toBe("none")
    const marker = markerOf(section)
    expect(marker.textContent).toBe("(Compare to other applicants)")
    expect(marker.style.color).toBe(colors.hiddenMarker)
    expect(marker.style.fontSize).toBe(hiddenMarkerFontSize)
    expect(marker.style.textAlign).toBe("center")
  })

  it("clicks the marker text to show the section again, and again to hide it", () => {
    pageWithSection(sectionWithText(TEXT))
    hideSections()
    const section = document.getElementById("section")!
    const marker = markerOf(section)
    marker.click()
    expect(section.style.display).toBe("")
    marker.click()
    expect(section.style.display).toBe("none")
  })

  it("adds only one marker when called again", () => {
    pageWithSection(sectionWithText(TEXT))
    hideSections()
    hideSections()
    expect(document.querySelectorAll("#page > div")).toHaveLength(2) // marker + section
  })

  it("keeps content before and after the section", () => {
    pageWithSection(`<p>Job title</p>${sectionWithText(TEXT)}<p>About the job</p>`)
    hideSections()
    expect(document.getElementById("section")!.style.display).toBe("none")
    expect(document.body.textContent).toContain("Job title")
    expect(document.body.textContent).toContain("About the job")
  })

  it("matches text with extra spaces around it", () => {
    pageWithSection(sectionWithText(`  ${TEXT}  `))
    hideSections()
    expect(document.getElementById("section")!.style.display).toBe("none")
  })

  it("leaves sections where the phrase is not at the start", () => {
    pageWithSection(sectionWithText(`Applicants: ${TEXT}`, "keep"))
    hideSections()
    expect(document.getElementById("keep")!.style.display).toBe("")
  })

  it("matches the exact case only", () => {
    pageWithSection(sectionWithText(TEXT.toLowerCase(), "keep"))
    hideSections()
    expect(document.getElementById("keep")!.style.display).toBe("")
  })

  it("matches text without the word over", () => {
    pageWithSection(sectionWithText("See how you compare to 100 other applicants"))
    hideSections()
    expect(document.getElementById("section")!.style.display).toBe("none")
  })

  it("keeps a big container that starts with the section text visible", () => {
    pageWithSection(`${sectionWithText(TEXT)}<div>About the job ${"job description ".repeat(50)}</div>`)
    hideSections()
    expect(document.getElementById("section")!.style.display).toBe("none")
    expect(document.getElementById("page")!.style.display).toBe("")
  })

  it("hides nothing when the P has too few parents above it", () => {
    document.body.innerHTML = `<p>${TEXT}</p>`
    hideSections()
    expect(document.body.querySelector("div")).toBeNull()
  })

  describe("with DEBUG on", () => {
    beforeEach(() => {
      mock.debug = true
    })

    it("keeps the section visible and marks it with a red border", () => {
      pageWithSection(sectionWithText(TEXT, "section", "<button>Try Premium</button>"))
      hideSections()
      const section = document.getElementById("section")!
      expect(section.style.display).toBe("")
      expect(section.style.border).toBe(colors.debugBorder)
      expect(document.querySelector("#page > div")).toBe(section) // no marker added
    })

    it("leaves other divs without a border", () => {
      pageWithSection(sectionWithText(`Applicants: ${TEXT}`, "keep"))
      hideSections()
      expect(document.getElementById("keep")!.style.border).toBe("")
    })

    it("does not mark the big container around the section", () => {
      pageWithSection(`${sectionWithText(TEXT)}<div>About the job ${"job description ".repeat(50)}</div>`)
      hideSections()
      expect(document.getElementById("page")!.style.border).toBe("")
      expect(document.getElementById("section")!.style.border).toBe(colors.debugBorder)
    })
  })
})

describe("hideSections: unlock hiring insights section", () => {
  const TEXT = "Unlock hiring insights about applicants"
  const PARENT_LEVEL = hideSectionRules.find((rule) => rule.selector === "h2")!.parentLevel

  beforeEach(() => {
    document.body.innerHTML = ""
    mock.debug = false
  })

  // The title is an H2; the card section to hide is PARENT_LEVEL parents above it.
  function sectionWithTitle(title: string, id = "section", extra = ""): string {
    let inner = `<h2>${title}</h2>`
    for (let level = 1; level < PARENT_LEVEL; level++) inner = `<div>${inner}</div>`
    return `<div id="${id}">${inner}${extra}</div>`
  }

  function markerOf(section: HTMLElement): HTMLElement {
    return section.previousElementSibling as HTMLElement
  }

  it("hides the section above the H2 and puts its name in parentheses in its place", () => {
    document.body.innerHTML = `<div id="page">${sectionWithTitle(TEXT, "section", "<button>Try Premium</button>")}</div>`
    hideSections()
    const section = document.getElementById("section")!
    expect(section.style.display).toBe("none")
    expect(markerOf(section).textContent).toBe("(Unlock hiring insights)")
    expect(document.getElementById("page")!.style.display).toBe("")
  })

  it("clicks the marker text to show the section again, and again to hide it", () => {
    document.body.innerHTML = sectionWithTitle(TEXT)
    hideSections()
    const section = document.getElementById("section")!
    const marker = markerOf(section)
    marker.click()
    expect(section.style.display).toBe("")
    marker.click()
    expect(section.style.display).toBe("none")
  })

  it("adds only one marker when called again", () => {
    document.body.innerHTML = `<div id="page">${sectionWithTitle(TEXT)}</div>`
    hideSections()
    hideSections()
    expect(document.querySelectorAll("#page > div")).toHaveLength(2) // marker + section
  })

  it("leaves sections where the text is not at the start", () => {
    document.body.innerHTML = sectionWithTitle(`Applicants: ${TEXT}`, "keep")
    hideSections()
    expect(document.getElementById("keep")!.style.display).toBe("")
  })

  it("leaves a section with a similar title alone", () => {
    document.body.innerHTML = sectionWithTitle("Unlock hiring insights", "keep")
    hideSections()
    expect(document.getElementById("keep")!.style.display).toBe("")
  })

  it("does nothing when the H2 has too few parents above it", () => {
    document.body.innerHTML = `<h2>${TEXT}</h2>`
    hideSections()
    expect(document.body.querySelector("div")).toBeNull()
    expect(document.querySelector("h2")!.style.display).toBe("")
  })

  it("with DEBUG on, keeps the section visible and marks it with a red border", () => {
    mock.debug = true
    document.body.innerHTML = sectionWithTitle(TEXT, "section", "<button>Try Premium</button>")
    hideSections()
    const section = document.getElementById("section")!
    expect(section.style.display).toBe("")
    expect(section.style.border).toBe(colors.debugBorder)
    expect(document.querySelector("div[data-hidden]")).toBeNull()
  })
})

describe("hideSections: recent hiring trends section", () => {
  const TEXT = "See recent hiring trends for Software Development Engineer"
  const RULE = hideSectionRules.find((rule) => rule.key === "recentHiringTrends")!

  beforeEach(() => {
    document.body.innerHTML = ""
    mock.debug = false
  })

  // The card text is in a P; the section to hide is the rule's parent level above it.
  function trendsPage(): void {
    let inner = `<p><span>See recent hiring trends for </span><a href="/jobs/">Acme</a></p>`
    for (let level = 1; level < RULE.parentLevel; level++) inner = `<div>${inner}</div>`
    document.body.innerHTML = `<div id="page"><div id="section">${inner}</div></div>`
  }

  it("hides the section above the P and names it in the marker", () => {
    trendsPage()
    hideSections()
    const section = document.getElementById("section")!
    expect(section.style.display).toBe("none")
    expect((section.previousElementSibling as HTMLElement).textContent).toBe(`(${RULE.label})`)
  })

  it("leaves the section visible when its setting is off", () => {
    trendsPage()
    hideSections(document, { ...hiddenSectionDefaults, recentHiringTrends: false })
    expect(document.getElementById("section")!.style.display).toBe("")
    expect(document.querySelector("div[data-hidden-marker]")).toBeNull()
  })

  it("keeps a section whose text only contains the phrase visible", () => {
    document.body.innerHTML = `<div id="page"><div id="keep"><p>Applicants ${TEXT}</p></div></div>`
    hideSections()
    expect(document.getElementById("keep")!.style.display).toBe("")
  })
})

describe("hideSections: sections turned off in the options", () => {
  const PROFILE_TEXT = "Your profile and resume 3+ years"
  const PARENT_LEVEL = hideSectionRules.find((rule) => rule.key === "profileAndResume")!.parentLevel

  beforeEach(() => {
    document.body.innerHTML = ""
    mock.debug = false
  })

  function profilePage(): void {
    let inner = `<div>${PROFILE_TEXT}</div>`
    for (let level = 1; level < PARENT_LEVEL; level++) inner = `<div>${inner}</div>`
    document.body.innerHTML = `<div id="page"><div id="section">${inner}</div></div>`
  }

  it("leaves the section visible and puts no marker when its setting is false", () => {
    profilePage()
    hideSections(document, { ...hiddenSectionDefaults, profileAndResume: false })
    expect(document.getElementById("section")!.style.display).toBe("")
    expect(document.querySelector("div[data-hidden]")).toBeNull()
    expect(document.querySelector("div[data-hidden-marker]")).toBeNull()
  })

  it("treats a missing key as enabled", () => {
    profilePage()
    hideSections(document, {})
    expect(document.getElementById("section")!.style.display).toBe("none")
  })

  it("shows the section again when its setting turns off", () => {
    profilePage()
    hideSections()
    hideSections(document, { ...hiddenSectionDefaults, profileAndResume: false })
    expect(document.getElementById("section")!.style.display).toBe("")
    expect(document.querySelector("div[data-hidden-marker]")).toBeNull()
    expect(document.querySelectorAll("#page > div")).toHaveLength(1) // only the section
  })

  it("hides the section again when its setting turns back on", () => {
    profilePage()
    hideSections(document, { ...hiddenSectionDefaults, profileAndResume: false })
    hideSections()
    expect(document.getElementById("section")!.style.display).toBe("none")
    expect(document.querySelector("div[data-hidden-marker]")!.textContent).toBe("(Your profile and resume)")
  })

  it("with DEBUG on, marks the section only while its setting is true", () => {
    mock.debug = true
    profilePage()
    hideSections(document, { ...hiddenSectionDefaults, profileAndResume: false })
    expect(document.getElementById("section")!.style.border).toBe("")
    hideSections()
    expect(document.getElementById("section")!.style.border).toBe(colors.debugBorder)
  })
})

describe("useWholePage", () => {
  beforeEach(() => {
    document.body.innerHTML = ""
  })

  // The job list and the job description sit side by side; each holds a box with the rows of its list.
  function twoPanePage(): void {
    document.body.innerHTML = `
      <div id="box">
        <div id="row">
          <div id="list"><div data-testid="lazy-column" data-component-type="LazyColumn" componentkey="SearchResultsMainContent">Job list</div></div>
          <div id="detail"><div data-testid="lazy-column" data-component-type="LazyColumn"><div id="section"><div><h2>About the job</h2></div></div></div></div>
        </div>
      </div>`
  }

  it("lets the boxes above the columns use the full width and keeps the job list", () => {
    twoPanePage()
    useWholePage(true, findAboutTheJob(document)!)
    expect(document.getElementById("list")!.style.display).toBe("")
    expect(document.getElementById("box")!.style.getPropertyValue("max-width")).toBe("100%")
    expect(document.getElementById("row")!.style.getPropertyValue("max-width")).toBe("100%")
    expect(document.getElementById("detail")!.style.getPropertyValue("max-width")).toBe("100%")
    expect(document.getElementById("detail")!.style.getPropertyValue("flex")).toBe("1 1 auto")
    expect(document.getElementById("section")!.style.display).not.toBe("none")
  })

  it("clears the width styles again when the setting turns off", () => {
    twoPanePage()
    const found = findAboutTheJob(document)!
    useWholePage(true, found)
    useWholePage(false, found)
    expect(document.getElementById("box")!.style.getPropertyValue("max-width")).toBe("")
    expect(document.getElementById("row")!.style.getPropertyValue("max-width")).toBe("")
    expect(document.getElementById("detail")!.style.getPropertyValue("max-width")).toBe("")
    expect(document.getElementById("detail")!.style.getPropertyValue("flex")).toBe("")
    expect(document.getElementById("list")!.getAttribute("style")).toBeNull()
  })

  it("leaves the page alone when no job list column exists", () => {
    document.body.innerHTML =
      '<div id="row"><div id="detail" data-testid="lazy-column"><div id="section"><div><h2>About the job</h2></div></div></div></div>'
    expect(findJobListColumn(findAboutTheJob(document)!.section)).toBeNull()
    useWholePage(true, findAboutTheJob(document)!)
    expect(document.getElementById("row")!.getAttribute("style")).toBeNull()
  })
})
