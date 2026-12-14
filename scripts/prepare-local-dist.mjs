// Prepares dist/ for loading as an unpacked extension in Chrome.
// Runs after vite build: writes the manifest with a date/time version
// (YY.M.D.HHMM, each part valid for Chrome) and copies the icons.
import fs from "node:fs"

const now = new Date()
const version = [
  now.getFullYear() % 100,
  now.getMonth() + 1,
  now.getDate(),
  String(now.getHours()).padStart(2, "0") + String(now.getMinutes()).padStart(2, "0"),
].join(".")

fs.writeFileSync("dist/manifest.json", fs.readFileSync("src/manifest.json", "utf8").replace("__VERSION__", version))
fs.cpSync("images", "dist/images", { recursive: true })

console.log(`!!! dist ready !!! version ${version}`)
