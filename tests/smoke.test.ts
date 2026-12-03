import { readFileSync } from "fs"
import { dirname, resolve } from "path"
import { fileURLToPath } from "url"
import { describe, expect, it } from "vitest"

const rootDir = dirname(fileURLToPath(import.meta.url))

describe("manifest", () => {
  const manifest = JSON.parse(readFileSync(resolve(rootDir, "../src/manifest.json"), "utf8"))

  it("is a valid Manifest V3", () => {
    expect(manifest.manifest_version).toBe(3)
  })

  // A default_popup would win over the side panel and bring back the toolbar menu.
  it("serves the settings page from the side panel", () => {
    expect(manifest.permissions).toContain("sidePanel")
    expect(manifest.side_panel.default_path).toBe("options.html")
    expect(manifest.background.service_worker).toBe("background.js")
    expect(manifest.action).toBeTypeOf("object")
    expect(manifest.action.default_popup).toBeUndefined()
    expect(manifest.options_ui).toBeUndefined()
  })
})
