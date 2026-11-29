// Separate build for the content script: MV3 content scripts cannot use ES
// module imports, so this entry must stay a single self-contained file.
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
      input: { "cleanup-job": resolve(rootDir, "src/cleanup-job.ts") },
      output: { entryFileNames: "[name].js" },
    },
  },
})
