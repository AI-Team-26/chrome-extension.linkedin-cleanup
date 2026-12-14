// Turns a saved LinkedIn job page into a small anonymized test fixture.
// Usage: pnpm fixture <saved-page.html> [output.html] [--replace "old=new"]...
//
// Removes scripts, styles, images and charts (they carry account data and are megabytes in size), strips every attribute except a few structural ones so no
// URL, account ID or tracking token survives, and drops HTML comments (the browser save puts the full page URL in one). --replace swaps personal text, like
// your job search keywords, for generic text. Review the output before committing it.
import fs from "node:fs"
import { Window } from "happy-dom"

const files = []
const replacements = []
for (let i = 2; i < process.argv.length; i++) {
  if (process.argv[i] === "--replace") {
    const pair = process.argv[++i] ?? ""
    const eq = pair.indexOf("=")
    if (eq < 1) {
      console.error(`--replace needs "old=new", got: ${pair}`)
      process.exit(1)
    }
    replacements.push([pair.slice(0, eq), pair.slice(eq + 1)])
  } else {
    files.push(process.argv[i])
  }
}
const [input, output = "tests/fixtures/job-page.html"] = files
if (!input) {
  console.error('Usage: pnpm fixture <saved-page.html> [output.html] [--replace "old=new"]...')
  process.exit(1)
}

const window = new Window()
const doc = window.document
doc.write(fs.readFileSync(input, "utf8"))

const drop = "script,style,link,meta,noscript,iframe,svg,img,video,audio,canvas,picture,source,object,embed,template"
for (const el of doc.querySelectorAll(drop)) el.remove()

const keep = new Set(["class", "id", "data-testid", "data-component-type", "componentkey", "type"])
for (const el of doc.querySelectorAll("*")) {
  for (const name of el.getAttributeNames()) {
    if (!keep.has(name)) el.removeAttribute(name)
  }
}

const walker = doc.createTreeWalker(doc.documentElement, 128 /* SHOW_COMMENT */)
const comments = []
while (walker.nextNode()) comments.push(walker.currentNode)
for (const comment of comments) comment.remove()

let html = "<!doctype html>\n" + doc.documentElement.outerHTML
for (const [oldText, newText] of replacements) html = html.replaceAll(oldText, newText)

fs.writeFileSync(output, html)
const mb = (n) => (n / 1e6).toFixed(2) + " MB"
console.log(`${input} (${mb(fs.statSync(input).size)}) -> ${output} (${mb(html.length)})`)
await window.happyDOM.close()
