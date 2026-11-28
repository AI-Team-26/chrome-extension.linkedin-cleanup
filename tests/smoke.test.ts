import { readFileSync } from "fs"
import { dirname, resolve } from "path"
import { fileURLToPath } from "url"
import { describe, expect, it } from "vitest"
import { greeting } from "../src/greeting"

const rootDir = dirname(fileURLToPath(import.meta.url))

describe("manifest", () => {
  const manifest = JSON.parse(readFileSync(resolve(rootDir, "../src/manifest.json"), "utf8"))

  it("is a valid Manifest V3", () => {
    expect(manifest.manifest_version).toBe(3)
    expect(manifest.background.service_worker).toBe("service-worker.js")
    expect(manifest.action.default_popup).toBe("popup.html")
  })
})

describe("popup", () => {
  it("greets", () => {
    expect(greeting()).toMatch(/Hello/)
  })
})
