// Prepares dist/ for shipping: writes dist/manifest.json with the release version
// YY.M.D and copies the icons. Pass --local for an unpacked build, which adds HHMM
// so the version changes on every build and Chrome shows that a reload picked up
// the change. Every part stays a valid Chrome version integer (0-65535, no leading zeros).
// Prints the version to stdout, so the release workflow reads it back with $(node ...).
import fs from "node:fs"

function versionParts(now) {
  return [now.getFullYear() % 100, now.getMonth() + 1, now.getDate(), now.getHours() * 100 + now.getMinutes()]
}

const parts = versionParts(new Date())
const version = (process.argv.includes("--local") ? parts : parts.slice(0, 3)).join(".")

fs.writeFileSync("dist/manifest.json", fs.readFileSync("src/manifest.json", "utf8").replace("__VERSION__", version))
fs.cpSync("images", "dist/images", { recursive: true })

console.log(version)
