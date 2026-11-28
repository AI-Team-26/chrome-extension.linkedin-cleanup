import { beforeEach, describe, expect, it } from "vitest"
import { colors } from "../src/constants"
import { expandJobDescription, highlightJobDescription } from "../src/expand-job-description"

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

  it("styles the description and the heading", () => {
    document.body.innerHTML = "<div><h2>About the job</h2><p>We are looking for...</p></div>"
    highlightJobDescription()
    const heading = document.querySelector("h2")!
    const description = document.querySelector("p")!
    expect(heading.style.color).toBe(colors.highlight)
    expect(description.style.backgroundColor).toBe(colors.jobDescriptionBackground)
    expect(description.style.border).toBe(colors.jobDescriptionBorder)
  })

  it("matches the heading ignoring case and extra spaces", () => {
    document.body.innerHTML = "<div><h2>  About The Job  </h2><p>Text</p></div>"
    highlightJobDescription()
    expect(document.querySelector("p")!.style.border).toBe(colors.jobDescriptionBorder)
  })

  it("leaves other divs and paragraphs alone", () => {
    document.body.innerHTML = "<div><h2>Other section</h2><p>Text</p></div><p>Outside</p>"
    highlightJobDescription()
    for (const p of document.querySelectorAll("p")) {
      expect(p.style.border).toBe("")
      expect(p.style.backgroundColor).toBe("")
    }
  })

  it("colors the heading even when there is no paragraph yet", () => {
    document.body.innerHTML = "<div><h2>About the job</h2></div>"
    highlightJobDescription()
    expect(document.querySelector("h2")!.style.color).toBe(colors.highlight)
  })
})
