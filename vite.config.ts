import { fileURLToPath } from "url"
import { dirname, resolve } from "path"
import { defineConfig } from "vite"

const rootDir = dirname(fileURLToPath(import.meta.url))

export default defineConfig({
  build: {
    outDir: "dist",
    emptyOutDir: true,
    rollupOptions: {
      input: {
        main: resolve(rootDir, "popup.html"),
        "expand-job-description": resolve(rootDir, "src/expand-job-description.ts"),
      },
      output: {
        // Scripts referenced by manifest.json must have stable names
        entryFileNames: (chunk) => (chunk.name === "expand-job-description" ? "[name].js" : "assets/[name]-[hash].js"),
      },
    },
  },
})
