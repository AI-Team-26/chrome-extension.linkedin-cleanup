import { beforeEach, describe, expect, it, vi } from "vitest"

// DEBUG is a const, so tests control it through a mock of the constants module.
const mock = vi.hoisted(() => ({ debug: false }))
vi.mock("../src/constants", async (importOriginal) => ({
  ...(await importOriginal<typeof import("../src/constants")>()),
  get DEBUG() {
    return mock.debug
  },
}))
import { colors, jobDescriptionPadding, jobDescriptionRadius } from "../src/constants"
import {
  expandJobDescription,
  highlightJobDescription,
  removeCompareApplicantsBox,
} from "../src/expand-job-description"

function countClicks(button: HTMLElement): () => number {
  let clicks = 0
  button.addEventListener("click", () => clicks++)
  return () => clicks
}

describe("expandJobDescription", () => {
  beforeEach(() => {
    document.body.innerHTML = ""
  })

  it("clicks a button whose span says more", () => {
    document.body.innerHTML = "<button><span>more</span></button>"
    const clicks = countClicks(document.querySelector("button")!)
    expandJobDescription()
    expect(clicks()).toBe(1)
  })

  it("clicks each button only once", () => {
    document.body.innerHTML = "<button><span>more</span></button>"
    const clicks = countClicks(document.querySelector("button")!)
    expandJobDescription()
    expandJobDescription()
    expect(clicks()).toBe(1)
  })

  it("matches text ending with more, ignoring case and leading symbols", () => {
    document.body.innerHTML = `
            <button id="a"><span>…more</span></button>
            <button id="b"><span>Show More</span></button>
            <button id="c"><span>  more  </span></button>
        `
    const counters = ["a", "b", "c"].map((id) => countClicks(document.getElementById(id)!))
    expandJobDescription()
    for (const clicks of counters) {
      expect(clicks()).toBe(1)
    }
  })

  it("leaves other buttons alone", () => {
    document.body.innerHTML = `
            <button id="a">more</button>
            <button id="b"><span>less</span></button>
            <button id="c"><span>moreover</span></button>
        `
    const counters = ["a", "b", "c"].map((id) => countClicks(document.getElementById(id)!))
    expandJobDescription()
    for (const clicks of counters) {
      expect(clicks()).toBe(0)
    }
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

describe("removeCompareApplicantsBox", () => {
  beforeEach(() => {
    document.body.innerHTML = ""
    mock.debug = false
  })

  // The card text is in a P; the box to remove is three parents above it.
  function pageWithBox(inner: string): void {
    document.body.innerHTML = `<div id="page">${inner}</div>`
  }

  it("removes the div three parents above the P, with all its content", () => {
    pageWithBox(`
            <div id="box">
                <div><div><p>See how you compare to over 100 other applicants</p></div></div>
                <button>Try Premium</button>
            </div>
        `)
    removeCompareApplicantsBox()
    expect(document.getElementById("box")).toBeNull()
    expect(document.getElementById("page")!.textContent!.trim()).toBe("")
  })

  it("keeps content before and after the box", () => {
    pageWithBox(`
            <p>Job title</p>
            <div id="box"><div><div><p>See how you compare to over 100 other applicants</p></div></div></div>
            <p>About the job</p>
        `)
    removeCompareApplicantsBox()
    expect(document.getElementById("box")).toBeNull()
    expect(document.body.textContent).toContain("Job title")
    expect(document.body.textContent).toContain("About the job")
  })

  it("matches text with extra spaces around it", () => {
    pageWithBox("<div id=box><div><div><p>  See how you compare to over 100 other applicants  </p></div></div></div>")
    removeCompareApplicantsBox()
    expect(document.getElementById("box")).toBeNull()
  })

  it("leaves boxes where the phrase is not at the start", () => {
    pageWithBox("<div id=keep><div><div><p>Applicants: See how you compare to over 100 others</p></div></div></div>")
    removeCompareApplicantsBox()
    expect(document.getElementById("keep")).not.toBeNull()
  })

  it("matches the exact case only", () => {
    pageWithBox("<div id=keep><div><div><p>see how you compare to over 100 others</p></div></div></div>")
    removeCompareApplicantsBox()
    expect(document.getElementById("keep")).not.toBeNull()
  })

  it("matches text without the word over", () => {
    pageWithBox("<div id=box><div><div><p>See how you compare to 100 other applicants</p></div></div></div>")
    removeCompareApplicantsBox()
    expect(document.getElementById("box")).toBeNull()
  })

  it("keeps a big container that starts with the box text", () => {
    pageWithBox(`
            <div id="box"><div><div><p>See how you compare to over 100 other applicants</p></div></div></div>
            <div>About the job ${"job description ".repeat(50)}</div>
        `)
    removeCompareApplicantsBox()
    expect(document.getElementById("box")).toBeNull()
    expect(document.getElementById("page")).not.toBeNull()
    expect(document.body.textContent).toContain("About the job")
  })

  it("removes nothing when the P has fewer than three parents above it", () => {
    document.body.innerHTML = "<p>See how you compare to over 100 other applicants</p>"
    removeCompareApplicantsBox()
    expect(document.body.querySelector("p")).not.toBeNull()
  })

  describe("with DEBUG on", () => {
    beforeEach(() => {
      mock.debug = true
    })

    it("keeps the box and marks it with a red border", () => {
      pageWithBox(`
                <div id="box">
                    <div><div><p>See how you compare to over 100 other applicants</p></div></div>
                    <button>Try Premium</button>
                </div>
            `)
      removeCompareApplicantsBox()
      const box = document.getElementById("box")!
      expect(box).not.toBeNull()
      expect(box.style.border).toBe(colors.debugBorder)
      expect(document.body.textContent).toContain("See how you compare")
    })

    it("leaves other divs without a border", () => {
      pageWithBox("<div id=keep><div><div><p>Applicants: See how you compare to over 100 others</p></div></div></div>")
      removeCompareApplicantsBox()
      expect(document.getElementById("keep")!.style.border).toBe("")
    })

    it("does not mark the big container around the box", () => {
      pageWithBox(`
                <div id="box"><div><div><p>See how you compare to over 100 other applicants</p></div></div></div>
                <div>About the job ${"job description ".repeat(50)}</div>
            `)
      removeCompareApplicantsBox()
      expect(document.getElementById("page")!.style.border).toBe("")
      expect(document.getElementById("box")!.style.border).toBe(colors.debugBorder)
    })
  })
})
