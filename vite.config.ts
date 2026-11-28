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
        "service-worker": resolve(rootDir, "src/service-worker.ts"),
      },
      output: {
        // The service worker must have a stable name referenced by manifest.json
        entryFileNames: (chunk) => (chunk.name === "service-worker" ? "[name].js" : "assets/[name]-[hash].js"),
      },
    },
  },
})
