import { readFileSync } from "fs"
import { dirname, resolve } from "path"
import { fileURLToPath } from "url"
import { describe, expect, it } from "vitest"
import { greeting } from "../src/greeting"

const rootDir = dirname(fileURLToPath(import.meta.url))
const popupHtml = readFileSync(resolve(rootDir, "../popup.html"), "utf8")
// Extract only the body markup and strip <script> tags so happy-dom doesn't try to execute them.
const bodyContent = popupHtml.match(/<body[^>]*>([\s\S]*)<\/body>/)![1].replace(/<script[^>]*><\/script>/g, "")

describe("popup", () => {
  it("auto-renders greeting on load", async () => {
    document.body.innerHTML = bodyContent
    // Dynamic import triggers module-level renderGreeting() with DOM ready
    await import("../src/popup-main")
    const el = document.querySelector("#greeting")!
    expect(el.textContent).toBe(greeting())
  })

  it("throws if #greeting is missing from the page", async () => {
    const { renderGreeting } = await import("../src/popup-main")
    document.body.innerHTML = "<div><p>no greeting here</p></div>"
    expect(() => renderGreeting()).toThrow()
  })

  it("greeting returns expected string", () => {
    expect(greeting()).toBe("Hello from the popup!")
  })
})
