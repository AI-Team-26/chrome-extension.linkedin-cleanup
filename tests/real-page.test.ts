// Runs the cleanup functions against a real LinkedIn job page, saved and
// anonymized into tests/fixtures/job-page.html by `pnpm fixture`.
// See tests/fixtures/README.md for how the fixture is made.
import { readFileSync } from "fs"
import { dirname, resolve } from "path"
import { fileURLToPath } from "url"
import { beforeEach, describe, expect, it } from "vitest"
import { ABOUT_THE_JOB, colors, hideSectionRules, hiddenSectionDefaults } from "../src/constants"
import {
  expandJobDescription,
  findAboutTheJob,
  findJobListColumn,
  highlightJobDescription,
  hideSections,
  moveJobDescriptionToTop,
  useWholePage,
} from "../src/cleanup-job"

const fixturePath = resolve(dirname(fileURLToPath(import.meta.url)), "fixtures/job-page.html")
const pageBody = new DOMParser().parseFromString(readFileSync(fixturePath, "utf8"), "text/html").body.innerHTML

// A rule counts as present when some element's text starts with its trigger text,
// the same condition hideSections uses.
function presentRules(): typeof hideSectionRules {
  return hideSectionRules.filter((rule) =>
    Array.from(document.querySelectorAll(rule.selector)).some((el) => el.textContent?.trim().startsWith(rule.text)),
  )
}

function markers(): string[] {
  return Array.from(document.querySelectorAll<HTMLElement>("div[data-hidden-marker]")).map((el) => el.textContent ?? "")
}

describe("real job page", () => {
  beforeEach(() => {
    document.body.innerHTML = pageBody
  })

  it("finds the About the job section", () => {
    const found = findAboutTheJob(document)
    expect(found).not.toBeNull()
    expect(found!.heading.textContent?.trim()).toBe(ABOUT_THE_JOB)
    expect(found!.section).toBeInstanceOf(HTMLDivElement)
  })

  it("highlights the About the job section", () => {
    const found = findAboutTheJob(document)!
    highlightJobDescription(found)
    expect(found.heading.style.color).toBe(colors.highlight)
    expect(found.section.style.border).toBe(colors.jobDescriptionBorder)
  })

  it("clicks each more button in the section at most once", () => {
    const found = findAboutTheJob(document)!
    const clicks = new Map<HTMLElement, number>()
    for (const button of found.section.querySelectorAll("button")) {
      clicks.set(button, 0)
      button.addEventListener("click", () => clicks.set(button, clicks.get(button)! + 1))
    }
    expandJobDescription(found)
    expandJobDescription(found)
    for (const count of clicks.values()) expect(count).toBeLessThanOrEqual(1)
    const total = Array.from(clicks.values()).reduce((sum, count) => sum + count, 0)
    expect(total).toBe(1)
  })

  it("moves the About the job section above the other sections, keeping the job title card on top", () => {
    const found = findAboutTheJob(document)!
    moveJobDescriptionToTop(found)
    const container = found.section.parentElement!.parentElement!.parentElement!
    expect(container.children.length).toBeGreaterThan(1)
    expect(container.firstElementChild!.contains(found.section)).toBe(true)
    const text = container.textContent ?? ""
    expect(text.indexOf(ABOUT_THE_JOB)).toBeLessThan(text.indexOf("Your profile and resume"))
    // The job title card sits outside the sections container and stays before it.
    expect(container.parentElement!.firstElementChild!.contains(found.section)).toBe(false)
    expect(findAboutTheJob(document)!.section).toBe(found.section)
  })

  it("hides every annoying section present on the page and names it in a marker", () => {
    const present = presentRules()
    const about = findAboutTheJob(document)!.section
    hideSections()
    for (const rule of present) expect(markers()).toContain(`(${rule.label})`)
    const hidden = Array.from(document.querySelectorAll<HTMLElement>("div[data-hidden]"))
    for (const el of hidden) {
      expect(el.style.display).toBe("none")
      // A level too big hides a container that holds other sections or the job description.
      expect(el.contains(about)).toBe(false)
      for (const other of hidden) if (other !== el) expect(el.contains(other)).toBe(false)
    }
  })

  it("leaves none of the annoying text visible", () => {
    hideSections()
    const visible = document.body.cloneNode(true) as HTMLElement
    for (const el of visible.querySelectorAll("[data-hidden], [data-hidden-marker]")) el.remove()
    for (const rule of hideSectionRules) {
      for (const el of visible.querySelectorAll("*")) {
        expect(el.textContent?.trim().startsWith(rule.text), `${rule.key}: text still visible`).toBe(false)
      }
    }
  })

  it("adds no extra markers when run again", () => {
    hideSections()
    const count = markers().length
    hideSections()
    expect(markers()).toHaveLength(count)
  })

  it("hides nothing when every setting is off", () => {
    const allOff = Object.fromEntries(Object.keys(hiddenSectionDefaults).map((key) => [key, false]))
    hideSections(document, allOff)
    expect(markers()).toHaveLength(0)
    expect(document.querySelector("div[data-hidden]")).toBeNull()
  })

  it("lets the job page use the free space beside it and keeps the job list", () => {
    const found = findAboutTheJob(document)!
    const list = findJobListColumn(found.section)
    expect(list).not.toBeNull()
    expect(list!.textContent).toContain("Jobs based on your preferences")
    useWholePage(true, found)
    const row = list!.parentElement!
    const detail = Array.from(row.children).find((child) => child.contains(found.section)) as HTMLElement
    expect(list!.getAttribute("style")).toBeNull()
    expect(row.style.getPropertyValue("max-width")).toBe("100%")
    expect(document.querySelector("main")!.style.getPropertyValue("max-width")).toBe("100%")
    expect(detail.style.getPropertyValue("max-width")).toBe("100%")
    expect(detail.style.getPropertyValue("flex")).toBe("1 1 auto")
    expect(found.section.style.display).not.toBe("none")
  })

  it("clears the width styles when the setting is off", () => {
    const found = findAboutTheJob(document)!
    const list = findJobListColumn(found.section)!
    useWholePage(true, found)
    useWholePage(false, found)
    expect(list.getAttribute("style")).toBeNull()
    expect(list.parentElement!.style.getPropertyValue("max-width")).toBe("")
    expect(document.querySelector("main")!.style.getPropertyValue("max-width")).toBe("")
    expect(document.body.getAttribute("style")).toBeNull()
  })
})
