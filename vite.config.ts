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
        options: resolve(rootDir, "options.html"),
      },
    },
  },
})
