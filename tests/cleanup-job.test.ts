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
  hideBoxRules,
  hideBoxTextFontSize,
  hiddenBoxDefaults,
  jobDescriptionPadding,
  jobDescriptionRadius,
} from "../src/constants"
import { expandJobDescription, findAboutTheJob, highlightJobDescription, hideBoxes } from "../src/cleanup-job"

function countClicks(button: HTMLElement): () => number {
  let clicks = 0
  button.addEventListener("click", () => clicks++)
  return () => clicks
}

describe("expandJobDescription", () => {
  beforeEach(() => {
    document.body.innerHTML = ""
  })

  // The more button only counts when it is inside the section box, two levels above the heading.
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

  it("styles the section box and the heading", () => {
    document.body.innerHTML = "<div id=box><div><h2>About the job</h2></div><div>We are looking for...</div></div>"
    highlightJobDescription(findAboutTheJob(document)!)
    const heading = document.querySelector("h2")!
    const box = document.getElementById("box")!
    expect(heading.style.color).toBe(colors.highlight)
    expect(box.style.backgroundColor).toBe(colors.jobDescriptionBackground)
    expect(box.style.border).toBe(colors.jobDescriptionBorder)
    expect(box.style.borderRadius).toBe(jobDescriptionRadius)
    expect(box.style.padding).toBe(jobDescriptionPadding)
  })

  it("works when the heading is a P element", () => {
    document.body.innerHTML = "<div id=box><div><p>About the job</p></div><div>Text</div></div>"
    highlightJobDescription(findAboutTheJob(document)!)
    expect(document.getElementById("box")!.style.border).toBe(colors.jobDescriptionBorder)
  })

  it("finds no section for other headings", () => {
    document.body.innerHTML = "<div><div><h2>Other section</h2></div><div>Text</div></div>"
    expect(findAboutTheJob(document)).toBeNull()
  })

  it("finds no section when there is no div two levels above the heading", () => {
    document.body.innerHTML = "<div><h2>About the job</h2></div>"
    expect(findAboutTheJob(document)).toBeNull()
  })

  it("styles the box even when the description is not loaded yet", () => {
    document.body.innerHTML = "<div id=box><div><h2>About the job</h2></div></div>"
    highlightJobDescription(findAboutTheJob(document)!)
    expect(document.querySelector("h2")!.style.color).toBe(colors.highlight)
    expect(document.getElementById("box")!.style.border).toBe(colors.jobDescriptionBorder)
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

describe("hideBoxes: compare applicants box", () => {
  const TEXT = "See how you compare to over 100 other applicants"
  const PARENT_BOX_LEVEL = hideBoxRules.find((rule) => rule.selector === "p")!.parentLevel

  beforeEach(() => {
    document.body.innerHTML = ""
    mock.debug = false
  })

  // The card text is in a P; the box to hide is PARENT_BOX_LEVEL parents above it.
  // Build that structure from the rule so the tests follow level changes.
  function boxWithText(text: string, id = "box", extra = ""): string {
    let inner = `<p>${text}</p>`
    for (let level = 1; level < PARENT_BOX_LEVEL; level++) inner = `<div>${inner}</div>`
    return `<div id="${id}">${inner}${extra}</div>`
  }

  function pageWithBox(inner: string): void {
    document.body.innerHTML = `<div id="page">${inner}</div>`
  }

  function markerOf(box: HTMLElement): HTMLElement {
    return box.previousElementSibling as HTMLElement
  }

  it("hides the box above the P and puts a HIDDEN text in its place", () => {
    pageWithBox(boxWithText(TEXT, "box", "<button>Try Premium</button>"))
    hideBoxes()
    const box = document.getElementById("box")!
    expect(box.style.display).toBe("none")
    const marker = markerOf(box)
    expect(marker.textContent).toBe("HIDDEN")
    expect(marker.style.color).toBe(colors.hideBoxText)
    expect(marker.style.fontSize).toBe(hideBoxTextFontSize)
    expect(marker.style.textAlign).toBe("center")
  })

  it("clicks the HIDDEN text to show the box again, and again to hide it", () => {
    pageWithBox(boxWithText(TEXT))
    hideBoxes()
    const box = document.getElementById("box")!
    const marker = markerOf(box)
    marker.click()
    expect(box.style.display).toBe("")
    marker.click()
    expect(box.style.display).toBe("none")
  })

  it("adds only one HIDDEN text when called again", () => {
    pageWithBox(boxWithText(TEXT))
    hideBoxes()
    hideBoxes()
    expect(document.querySelectorAll("#page > div")).toHaveLength(2) // marker + box
  })

  it("keeps content before and after the box", () => {
    pageWithBox(`<p>Job title</p>${boxWithText(TEXT)}<p>About the job</p>`)
    hideBoxes()
    expect(document.getElementById("box")!.style.display).toBe("none")
    expect(document.body.textContent).toContain("Job title")
    expect(document.body.textContent).toContain("About the job")
  })

  it("matches text with extra spaces around it", () => {
    pageWithBox(boxWithText(`  ${TEXT}  `))
    hideBoxes()
    expect(document.getElementById("box")!.style.display).toBe("none")
  })

  it("leaves boxes where the phrase is not at the start", () => {
    pageWithBox(boxWithText(`Applicants: ${TEXT}`, "keep"))
    hideBoxes()
    expect(document.getElementById("keep")!.style.display).toBe("")
  })

  it("matches the exact case only", () => {
    pageWithBox(boxWithText(TEXT.toLowerCase(), "keep"))
    hideBoxes()
    expect(document.getElementById("keep")!.style.display).toBe("")
  })

  it("matches text without the word over", () => {
    pageWithBox(boxWithText("See how you compare to 100 other applicants"))
    hideBoxes()
    expect(document.getElementById("box")!.style.display).toBe("none")
  })

  it("keeps a big container that starts with the box text visible", () => {
    pageWithBox(`${boxWithText(TEXT)}<div>About the job ${"job description ".repeat(50)}</div>`)
    hideBoxes()
    expect(document.getElementById("box")!.style.display).toBe("none")
    expect(document.getElementById("page")!.style.display).toBe("")
  })

  it("hides nothing when the P has too few parents above it", () => {
    document.body.innerHTML = `<p>${TEXT}</p>`
    hideBoxes()
    expect(document.body.querySelector("div")).toBeNull()
  })

  describe("with DEBUG on", () => {
    beforeEach(() => {
      mock.debug = true
    })

    it("keeps the box visible and marks it with a red border", () => {
      pageWithBox(boxWithText(TEXT, "box", "<button>Try Premium</button>"))
      hideBoxes()
      const box = document.getElementById("box")!
      expect(box.style.display).toBe("")
      expect(box.style.border).toBe(colors.debugBorder)
      expect(document.querySelector("#page > div")).toBe(box) // no marker added
    })

    it("leaves other divs without a border", () => {
      pageWithBox(boxWithText(`Applicants: ${TEXT}`, "keep"))
      hideBoxes()
      expect(document.getElementById("keep")!.style.border).toBe("")
    })

    it("does not mark the big container around the box", () => {
      pageWithBox(`${boxWithText(TEXT)}<div>About the job ${"job description ".repeat(50)}</div>`)
      hideBoxes()
      expect(document.getElementById("page")!.style.border).toBe("")
      expect(document.getElementById("box")!.style.border).toBe(colors.debugBorder)
    })
  })
})

describe("hideBoxes: helpful information box", () => {
  const TEXT = "Is this information helpful?"

  beforeEach(() => {
    document.body.innerHTML = ""
    mock.debug = false
  })

  it("hides the parent DIV of the element with the text", () => {
    document.body.innerHTML = `<div id="page"><div id="box"><span>${TEXT}</span><button>Yes</button><button>No</button></div></div>`
    hideBoxes()
    const box = document.getElementById("box")!
    expect(box.style.display).toBe("none")
    const marker = box.previousElementSibling as HTMLElement
    expect(marker.textContent).toBe("HIDDEN")
    expect(document.getElementById("page")!.style.display).toBe("")
  })

  it("matches the text inside a longer sentence", () => {
    document.body.innerHTML = `<div id="box"><p>Thanks! ${TEXT} Choose yes or no.</p></div>`
    hideBoxes()
    expect(document.getElementById("box")!.style.display).toBe("none")
  })

  it("hides only the parent DIV of the text element, not the bigger containers", () => {
    document.body.innerHTML = `<div id="outer"><div id="box"><div id="parent"><p>${TEXT}</p></div></div><p>Other content</p></div>`
    hideBoxes()
    expect(document.getElementById("parent")!.style.display).toBe("none")
    expect(document.getElementById("box")!.style.display).toBe("")
    expect(document.getElementById("outer")!.style.display).toBe("")
  })

  it("clicks the HIDDEN text to show the box again", () => {
    document.body.innerHTML = `<div id="box"><p>${TEXT}</p></div>`
    hideBoxes()
    const box = document.getElementById("box")!
    const marker = box.previousElementSibling as HTMLElement
    marker.click()
    expect(box.style.display).toBe("")
  })

  it("adds only one HIDDEN text when called again", () => {
    document.body.innerHTML = `<div id="page"><div id="box"><p>${TEXT}</p></div></div>`
    hideBoxes()
    hideBoxes()
    expect(document.querySelectorAll("#page > div")).toHaveLength(2) // marker + box
  })

  it("leaves boxes without the text alone", () => {
    document.body.innerHTML = `<div id="keep"><p>Is this job helpful?</p></div>`
    hideBoxes()
    expect(document.getElementById("keep")!.style.display).toBe("")
  })

  it("does nothing when the text is not inside a DIV", () => {
    document.body.innerHTML = `<p>${TEXT}</p>`
    hideBoxes()
    expect(document.querySelector("div")).toBeNull()
    expect(document.querySelector("p")!.style.display).toBe("")
  })

  it("with DEBUG on, keeps the box visible and marks it with a red border", () => {
    mock.debug = true
    document.body.innerHTML = `<div id="box"><p>${TEXT}</p></div>`
    hideBoxes()
    const box = document.getElementById("box")!
    expect(box.style.display).toBe("")
    expect(box.style.border).toBe(colors.debugBorder)
  })
})

describe("hideBoxes: unlock hiring insights box", () => {
  const TEXT = "Unlock hiring insights about applicants"
  const PARENT_BOX_LEVEL = hideBoxRules.find((rule) => rule.selector === "h2")!.parentLevel

  beforeEach(() => {
    document.body.innerHTML = ""
    mock.debug = false
  })

  // The title is an H2; the card box to hide is PARENT_BOX_LEVEL parents above it.
  function boxWithTitle(title: string, id = "box", extra = ""): string {
    let inner = `<h2>${title}</h2>`
    for (let level = 1; level < PARENT_BOX_LEVEL; level++) inner = `<div>${inner}</div>`
    return `<div id="${id}">${inner}${extra}</div>`
  }

  function markerOf(box: HTMLElement): HTMLElement {
    return box.previousElementSibling as HTMLElement
  }

  it("hides the box above the H2 and puts a HIDDEN text in its place", () => {
    document.body.innerHTML = `<div id="page">${boxWithTitle(TEXT, "box", "<button>Try Premium</button>")}</div>`
    hideBoxes()
    const box = document.getElementById("box")!
    expect(box.style.display).toBe("none")
    expect(markerOf(box).textContent).toBe("HIDDEN")
    expect(document.getElementById("page")!.style.display).toBe("")
  })

  it("clicks the HIDDEN text to show the box again, and again to hide it", () => {
    document.body.innerHTML = boxWithTitle(TEXT)
    hideBoxes()
    const box = document.getElementById("box")!
    const marker = markerOf(box)
    marker.click()
    expect(box.style.display).toBe("")
    marker.click()
    expect(box.style.display).toBe("none")
  })

  it("adds only one HIDDEN text when called again", () => {
    document.body.innerHTML = `<div id="page">${boxWithTitle(TEXT)}</div>`
    hideBoxes()
    hideBoxes()
    expect(document.querySelectorAll("#page > div")).toHaveLength(2) // marker + box
  })

  it("leaves boxes where the text is not at the start", () => {
    document.body.innerHTML = boxWithTitle(`Applicants: ${TEXT}`, "keep")
    hideBoxes()
    expect(document.getElementById("keep")!.style.display).toBe("")
  })

  it("leaves a box with a similar title alone", () => {
    document.body.innerHTML = boxWithTitle("Unlock hiring insights", "keep")
    hideBoxes()
    expect(document.getElementById("keep")!.style.display).toBe("")
  })

  it("does nothing when the H2 has too few parents above it", () => {
    document.body.innerHTML = `<h2>${TEXT}</h2>`
    hideBoxes()
    expect(document.body.querySelector("div")).toBeNull()
    expect(document.querySelector("h2")!.style.display).toBe("")
  })

  it("with DEBUG on, keeps the box visible and marks it with a red border", () => {
    mock.debug = true
    document.body.innerHTML = boxWithTitle(TEXT, "box", "<button>Try Premium</button>")
    hideBoxes()
    const box = document.getElementById("box")!
    expect(box.style.display).toBe("")
    expect(box.style.border).toBe(colors.debugBorder)
    expect(document.querySelector("div[data-hidden]")).toBeNull()
  })
})

describe("hideBoxes: boxes turned off in the options", () => {
  const PROFILE_TEXT = "Your profile and resume 3+ years"
  const PARENT_BOX_LEVEL = hideBoxRules.find((rule) => rule.key === "profileAndResume")!.parentLevel

  beforeEach(() => {
    document.body.innerHTML = ""
    mock.debug = false
  })

  function profilePage(): void {
    let inner = `<div>${PROFILE_TEXT}</div>`
    for (let level = 1; level < PARENT_BOX_LEVEL; level++) inner = `<div>${inner}</div>`
    document.body.innerHTML = `<div id="page"><div id="box">${inner}</div></div>`
  }

  it("leaves the box visible and puts no HIDDEN text when its setting is false", () => {
    profilePage()
    hideBoxes(document, { ...hiddenBoxDefaults, profileAndResume: false })
    expect(document.getElementById("box")!.style.display).toBe("")
    expect(document.querySelector("div[data-hidden]")).toBeNull()
    expect(document.querySelector("div[data-hidden-marker]")).toBeNull()
  })

  it("treats a missing key as enabled", () => {
    profilePage()
    hideBoxes(document, {} as Record<string, boolean>)
    expect(document.getElementById("box")!.style.display).toBe("none")
  })

  it("shows the box again when its setting turns off", () => {
    profilePage()
    hideBoxes()
    hideBoxes(document, { ...hiddenBoxDefaults, profileAndResume: false })
    expect(document.getElementById("box")!.style.display).toBe("")
    expect(document.querySelector("div[data-hidden-marker]")).toBeNull()
    expect(document.querySelectorAll("#page > div")).toHaveLength(1) // only the box
  })

  it("hides the box again when its setting turns back on", () => {
    profilePage()
    hideBoxes(document, { ...hiddenBoxDefaults, profileAndResume: false })
    hideBoxes()
    expect(document.getElementById("box")!.style.display).toBe("none")
    expect(document.querySelector("div[data-hidden-marker]")!.textContent).toBe("HIDDEN")
  })

  it("with DEBUG on, marks the box only while its setting is true", () => {
    mock.debug = true
    profilePage()
    hideBoxes(document, { ...hiddenBoxDefaults, profileAndResume: false })
    expect(document.getElementById("box")!.style.border).toBe("")
    hideBoxes()
    expect(document.getElementById("box")!.style.border).toBe(colors.debugBorder)
  })
})
