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
})
