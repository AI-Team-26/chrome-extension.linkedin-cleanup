// Separate build for the content script and the background worker: both must
// stay single self-contained files, so they cannot share ES module chunks.
// Runs after the options build and must not empty dist.
import { fileURLToPath } from "url"
import { dirname, resolve } from "path"
import { defineConfig } from "vite"

const rootDir = dirname(fileURLToPath(import.meta.url))

export default defineConfig({
  build: {
    outDir: "dist",
    emptyOutDir: false,
    rollupOptions: {
      input: {
        "cleanup-job": resolve(rootDir, "src/cleanup-job.ts"),
        background: resolve(rootDir, "src/background.ts"),
      },
      output: { entryFileNames: "[name].js" },
    },
  },
})
