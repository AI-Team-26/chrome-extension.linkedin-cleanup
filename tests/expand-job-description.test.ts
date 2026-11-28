import { beforeEach, describe, expect, it, vi } from "vitest"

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
  compareApplicantParentLevel,
  hideBoxTextFontSize,
  jobDescriptionPadding,
  jobDescriptionRadius,
} from "../src/constants"
import { expandJobDescription, highlightJobDescription, hideCompareApplicantsBox } from "../src/expand-job-description"

function countClicks(button: HTMLElement): () => number {
  let clicks = 0
  button.addEventListener("click", () => clicks++)
  return () => clicks
}

describe("expandJobDescription", () => {
  beforeEach(() => {
    document.body.innerHTML = ""
  })

  // The more button only counts when it is inside the description div after the heading.
  function pageWithDescription(buttons: string, outside = ""): void {
    document.body.innerHTML = `<div><h2>About the job</h2></div><div id="desc">${buttons}</div>${outside}`
  }

  it("clicks a button whose span says more", () => {
    pageWithDescription("<button><span>more</span></button>")
    const clicks = countClicks(document.querySelector("button")!)
    expandJobDescription()
    expect(clicks()).toBe(1)
  })

  it("clicks each button only once", () => {
    pageWithDescription("<button><span>more</span></button>")
    const clicks = countClicks(document.querySelector("button")!)
    expandJobDescription()
    expandJobDescription()
    expect(clicks()).toBe(1)
  })

  it("matches text ending with more, ignoring case and leading symbols", () => {
    pageWithDescription(`
            <button id="a"><span>…more</span></button>
            <button id="b"><span>Show More</span></button>
            <button id="c"><span>  more  </span></button>
        `)
    const counters = ["a", "b", "c"].map((id) => countClicks(document.getElementById(id)!))
    expandJobDescription()
    for (const clicks of counters) {
      expect(clicks()).toBe(1)
    }
  })

  it("leaves other buttons alone", () => {
    pageWithDescription(`
            <button id="a">more</button>
            <button id="b"><span>less</span></button>
            <button id="c"><span>moreover</span></button>
        `)
    const counters = ["a", "b", "c"].map((id) => countClicks(document.getElementById(id)!))
    expandJobDescription()
    for (const clicks of counters) {
      expect(clicks()).toBe(0)
    }
  })

  it("ignores more buttons outside the About the job description", () => {
    pageWithDescription("<p>Text</p>", '<div><button id="outside"><span>…more</span></button></div>')
    const clicks = countClicks(document.getElementById("outside")!)
    expandJobDescription()
    expect(clicks()).toBe(0)
  })

  it("does nothing when there is no About the job section", () => {
    document.body.innerHTML = "<button><span>more</span></button>"
    const clicks = countClicks(document.querySelector("button")!)
    expandJobDescription()
    expect(clicks()).toBe(0)
  })
})

describe("highlightJobDescription", () => {
  beforeEach(() => {
    document.body.innerHTML = ""
  })

  it("styles the next div and the heading", () => {
    document.body.innerHTML = "<div><h2>About the job</h2></div><div id=desc>We are looking for...</div>"
    highlightJobDescription()
    const heading = document.querySelector("h2")!
    const description = document.getElementById("desc")!
    expect(heading.style.color).toBe(colors.highlight)
    expect(description.style.backgroundColor).toBe(colors.jobDescriptionBackground)
    expect(description.style.border).toBe(colors.jobDescriptionBorder)
    expect(description.style.borderRadius).toBe(jobDescriptionRadius)
    expect(description.style.padding).toBe(jobDescriptionPadding)
  })

  it("matches the heading ignoring case and extra spaces", () => {
    document.body.innerHTML = "<div><h2>  About The Job  </h2></div><div id=desc>Text</div>"
    highlightJobDescription()
    expect(document.getElementById("desc")!.style.border).toBe(colors.jobDescriptionBorder)
  })

  it("leaves other divs alone", () => {
    document.body.innerHTML = "<div><h2>Other section</h2></div><div>Text</div>"
    highlightJobDescription()
    for (const div of document.querySelectorAll("div")) {
      expect(div.style.border).toBe("")
      expect(div.style.backgroundColor).toBe("")
    }
  })

  it("ignores a next sibling that is not a div", () => {
    document.body.innerHTML = "<div><h2>About the job</h2></div><p>Text</p>"
    highlightJobDescription()
    expect(document.querySelector("p")!.style.border).toBe("")
  })

  it("colors the heading even when there is no next div yet", () => {
    document.body.innerHTML = "<div><h2>About the job</h2></div>"
    highlightJobDescription()
    expect(document.querySelector("h2")!.style.color).toBe(colors.highlight)
  })
})

describe("hideCompareApplicantsBox", () => {
  const TEXT = "See how you compare to over 100 other applicants"

  beforeEach(() => {
    document.body.innerHTML = ""
    mock.debug = false
  })

  // The card text is in a P; the box to hide is compareApplicantParentLevel parents above it.
  // Build that structure from the constant so the tests follow level changes.
  function boxWithText(text: string, id = "box", extra = ""): string {
    let inner = `<p>${text}</p>`
    for (let level = 1; level < compareApplicantParentLevel; level++) inner = `<div>${inner}</div>`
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
    hideCompareApplicantsBox()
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
    hideCompareApplicantsBox()
    const box = document.getElementById("box")!
    const marker = markerOf(box)
    marker.click()
    expect(box.style.display).toBe("")
    marker.click()
    expect(box.style.display).toBe("none")
  })

  it("adds only one HIDDEN text when called again", () => {
    pageWithBox(boxWithText(TEXT))
    hideCompareApplicantsBox()
    hideCompareApplicantsBox()
    expect(document.querySelectorAll("#page > div")).toHaveLength(2) // marker + box
  })

  it("keeps content before and after the box", () => {
    pageWithBox(`<p>Job title</p>${boxWithText(TEXT)}<p>About the job</p>`)
    hideCompareApplicantsBox()
    expect(document.getElementById("box")!.style.display).toBe("none")
    expect(document.body.textContent).toContain("Job title")
    expect(document.body.textContent).toContain("About the job")
  })

  it("matches text with extra spaces around it", () => {
    pageWithBox(boxWithText(`  ${TEXT}  `))
    hideCompareApplicantsBox()
    expect(document.getElementById("box")!.style.display).toBe("none")
  })

  it("leaves boxes where the phrase is not at the start", () => {
    pageWithBox(boxWithText(`Applicants: ${TEXT}`, "keep"))
    hideCompareApplicantsBox()
    expect(document.getElementById("keep")!.style.display).toBe("")
  })

  it("matches the exact case only", () => {
    pageWithBox(boxWithText(TEXT.toLowerCase(), "keep"))
    hideCompareApplicantsBox()
    expect(document.getElementById("keep")!.style.display).toBe("")
  })

  it("matches text without the word over", () => {
    pageWithBox(boxWithText("See how you compare to 100 other applicants"))
    hideCompareApplicantsBox()
    expect(document.getElementById("box")!.style.display).toBe("none")
  })

  it("keeps a big container that starts with the box text visible", () => {
    pageWithBox(`${boxWithText(TEXT)}<div>About the job ${"job description ".repeat(50)}</div>`)
    hideCompareApplicantsBox()
    expect(document.getElementById("box")!.style.display).toBe("none")
    expect(document.getElementById("page")!.style.display).toBe("")
  })

  it("hides nothing when the P has too few parents above it", () => {
    document.body.innerHTML = `<p>${TEXT}</p>`
    hideCompareApplicantsBox()
    expect(document.body.querySelector("div")).toBeNull()
  })

  describe("with DEBUG on", () => {
    beforeEach(() => {
      mock.debug = true
    })

    it("keeps the box visible and marks it with a red border", () => {
      pageWithBox(boxWithText(TEXT, "box", "<button>Try Premium</button>"))
      hideCompareApplicantsBox()
      const box = document.getElementById("box")!
      expect(box.style.display).toBe("")
      expect(box.style.border).toBe(colors.debugBorder)
      expect(document.querySelector("#page > div")).toBe(box) // no marker added
    })

    it("leaves other divs without a border", () => {
      pageWithBox(boxWithText(`Applicants: ${TEXT}`, "keep"))
      hideCompareApplicantsBox()
      expect(document.getElementById("keep")!.style.border).toBe("")
    })

    it("does not mark the big container around the box", () => {
      pageWithBox(`${boxWithText(TEXT)}<div>About the job ${"job description ".repeat(50)}</div>`)
      hideCompareApplicantsBox()
      expect(document.getElementById("page")!.style.border).toBe("")
      expect(document.getElementById("box")!.style.border).toBe(colors.debugBorder)
    })
  })
})
