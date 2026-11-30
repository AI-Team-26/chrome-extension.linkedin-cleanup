import { describe, expect, it, vi } from "vitest"

// The content script only runs on job pages.
vi.stubGlobal("location", { pathname: "/jobs/view/123/" })

const PARENT_LEVEL = 7 // "Your profile and resume" rule: the section is 7 parents above the text.
const PROFILE_TEXT = "Your profile and resume 3+ years of experience"

// Builds the page with the profile section; the section to hide is PARENT_LEVEL parents above the text.
function buildProfileSection(): void {
  let inner = `<div>${PROFILE_TEXT}</div>`
  for (let level = 1; level < PARENT_LEVEL; level++) inner = `<div>${inner}</div>`
  document.body.innerHTML = `<div id="page"><div id="section">${inner}</div></div>`
}

function section(): HTMLElement {
  return document.getElementById("section")!
}

describe("hide a section only while its setting is on", () => {
  it("follows the stored setting live", async () => {
    buildProfileSection()
    await chrome.storage.sync.set({ hiddenSections: {} })
    await import("../src/cleanup-job")
    await Promise.resolve()
    expect(section().style.display).toBe("none")

    await chrome.storage.sync.set({ hiddenSections: { profileAndResume: false } })
    expect(section().style.display).toBe("")
    expect(document.querySelector("div[data-hidden-marker]")).toBeNull()

    await chrome.storage.sync.set({ hiddenSections: { profileAndResume: true } })
    expect(section().style.display).toBe("none")
  })

  it("hides the section again after the page content is replaced", async () => {
    buildProfileSection()
    await chrome.storage.sync.set({ hiddenSections: { profileAndResume: false } })
    await import("../src/cleanup-job")
    await Promise.resolve()
    expect(section().style.display).toBe("")

    buildProfileSection()
    await chrome.storage.sync.set({ hiddenSections: { profileAndResume: true } })
    expect(section().style.display).toBe("none")
  })
})
