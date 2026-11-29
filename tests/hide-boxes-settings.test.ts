import { describe, expect, it, vi } from "vitest"

// The content script only runs on job pages.
vi.stubGlobal("location", { pathname: "/jobs/view/123/" })

const PARENT_LEVEL = 7 // "Your profile and resume" rule: the box is 7 parents above the text.
const PROFILE_TEXT = "Your profile and resume 3+ years of experience"

// Builds the page with the profile box; the box to hide is PARENT_LEVEL parents above the text.
function buildProfileBox(): void {
  let inner = `<div>${PROFILE_TEXT}</div>`
  for (let level = 1; level < PARENT_LEVEL; level++) inner = `<div>${inner}</div>`
  document.body.innerHTML = `<div id="page"><div id="box">${inner}</div></div>`
}

function box(): HTMLElement {
  return document.getElementById("box")!
}

describe("hide a box only while its setting is on", () => {
  it("follows the stored setting live", async () => {
    buildProfileBox()
    await chrome.storage.sync.set({ hiddenBoxes: {} })
    await import("../src/cleanup-job")
    await Promise.resolve()
    expect(box().style.display).toBe("none")

    await chrome.storage.sync.set({ hiddenBoxes: { profileAndResume: false } })
    expect(box().style.display).toBe("")
    expect(document.querySelector("div[data-hidden-marker]")).toBeNull()

    await chrome.storage.sync.set({ hiddenBoxes: { profileAndResume: true } })
    expect(box().style.display).toBe("none")
  })

  it("hides the box again after the page content is replaced", async () => {
    buildProfileBox()
    await chrome.storage.sync.set({ hiddenBoxes: { profileAndResume: false } })
    await import("../src/cleanup-job")
    await Promise.resolve()
    expect(box().style.display).toBe("")

    buildProfileBox()
    await chrome.storage.sync.set({ hiddenBoxes: { profileAndResume: true } })
    expect(box().style.display).toBe("none")
  })
})
