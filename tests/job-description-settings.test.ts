import { describe, expect, it, vi } from "vitest"
import { jobDescriptionDefaults, type JobDescriptionKey } from "../src/constants"

// The content script only runs on job pages.
vi.stubGlobal("location", { pathname: "/jobs/view/123/" })

const MORE_BUTTON = "<button><span><span>…</span><span> more</span></span></button>"

// The job description sits in an only-child wrapper inside the container that
// holds all the sections, like on the real page.
function buildPage(): void {
  document.body.innerHTML = `
    <div id="page">
      <div id="header">Job title</div>
      <div id="sections">
        <div id="other"><p>Other section</p></div>
        <div id="wrapper">
          <div id="section"><div><h2>About the job</h2></div><p>Java and Kotlin</p>${MORE_BUTTON}</div>
        </div>
      </div>
    </div>`
}

// The job list and the job description sit side by side in the second box of the
// page content; the job list box carries the search results key.
function buildTwoPanePage(): void {
  document.body.innerHTML = `
    <main>
      <div>
        <div></div>
        <div id="box">
          <div id="row">
            <div id="list"><div componentkey="SearchResultsMainContent">Jobs based on your preferences</div></div>
            <div id="detail"><div><div id="section"><div><h2>About the job</h2></div><p>Java and Kotlin</p></div></div></div></div>
          </div>
        </div>
      </div>
    </main>`
}

// Store the settings before building the page: content script instances loaded
// by earlier tests still watch for changes, and they must already know these
// settings when the new page appears.
async function setUpPage(settings: Record<JobDescriptionKey, boolean> = jobDescriptionDefaults): Promise<void> {
  await chrome.storage.sync.set({ jobDescription: settings, goodWords: ["Kotlin"] })
  buildPage()
  vi.resetModules()
  await import("../src/cleanup-job")
  await Promise.resolve()
}

function sectionOrder(): string[] {
  return Array.from(document.getElementById("sections")!.children).map((el) => el.id)
}

function markedTexts(): string[] {
  return Array.from(document.querySelectorAll("span[data-word-highlighted]")).map((span) => span.textContent ?? "")
}

function countMoreClicks(): () => number {
  let clicks = 0
  document.querySelector("#section button")!.addEventListener("click", () => clicks++)
  return () => clicks
}

describe("job description settings", () => {
  it("by default moves the section to the top, expands it and highlights words", async () => {
    await chrome.storage.sync.set({ jobDescription: jobDescriptionDefaults, goodWords: ["Kotlin"] })
    buildPage()
    const clicks = countMoreClicks()
    vi.resetModules()
    await import("../src/cleanup-job")
    await Promise.resolve()
    expect(sectionOrder()).toEqual(["wrapper", "other"])
    expect(clicks()).toBe(1)
    expect(markedTexts()).toEqual(["Kotlin"])
  })

  it("leaves the section in place when move to top is off", async () => {
    await setUpPage({ ...jobDescriptionDefaults, moveToTop: false })
    expect(sectionOrder()).toEqual(["other", "wrapper"])
  })

  it("does not click the more button when expand is off", async () => {
    await chrome.storage.sync.set({ jobDescription: { ...jobDescriptionDefaults, expand: false } })
    buildPage()
    const clicks = countMoreClicks()
    vi.resetModules()
    await import("../src/cleanup-job")
    await Promise.resolve()
    expect(clicks()).toBe(0)
  })

  it("marks every case by default and only the typed case when case-sensitive is on", async () => {
    await chrome.storage.sync.set({ jobDescription: jobDescriptionDefaults, goodWords: ["kotlin"] })
    buildPage()
    vi.resetModules()
    await import("../src/cleanup-job")
    await Promise.resolve()
    expect(markedTexts()).toEqual(["Kotlin"])
    await chrome.storage.sync.set({
      jobDescription: { ...jobDescriptionDefaults, caseSensitive: true },
    })
    expect(markedTexts()).toEqual([])
  })

  it("does not mark words when highlight words is off", async () => {
    await setUpPage({ ...jobDescriptionDefaults, highlightWords: false })
    expect(markedTexts()).toEqual([])
  })

  it("removes the marks when highlight words is turned off live, and marks again when turned on", async () => {
    await setUpPage()
    expect(markedTexts()).toEqual(["Kotlin"])
    await chrome.storage.sync.set({ jobDescription: { ...jobDescriptionDefaults, highlightWords: false } })
    expect(markedTexts()).toEqual([])
    await chrome.storage.sync.set({ jobDescription: jobDescriptionDefaults })
    expect(markedTexts()).toEqual(["Kotlin"])
  })

  it("moves the section to the top when the setting is turned on live", async () => {
    await setUpPage({ ...jobDescriptionDefaults, moveToTop: false })
    expect(sectionOrder()).toEqual(["other", "wrapper"])
    await chrome.storage.sync.set({ jobDescription: jobDescriptionDefaults })
    expect(sectionOrder()).toEqual(["wrapper", "other"])
  })

  it("uses the free space on the sides by default, keeping the job list", async () => {
    await chrome.storage.sync.set({ jobDescription: jobDescriptionDefaults, goodWords: [] })
    buildTwoPanePage()
    vi.resetModules()
    await import("../src/cleanup-job")
    await Promise.resolve()
    expect(document.getElementById("box")!.style.getPropertyValue("width")).toBe("100%")
    expect(document.getElementById("list")!.getAttribute("style")).toBeNull()
  })

  it("leaves the page width alone when the whole page setting is off", async () => {
    await chrome.storage.sync.set({ jobDescription: { ...jobDescriptionDefaults, wholePage: false }, goodWords: [] })
    buildTwoPanePage()
    vi.resetModules()
    await import("../src/cleanup-job")
    await Promise.resolve()
    expect(document.getElementById("box")!.style.getPropertyValue("width")).toBe("")
    expect(document.getElementById("list")!.getAttribute("style")).toBeNull()
  })
})
