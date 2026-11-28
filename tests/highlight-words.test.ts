import { beforeEach, describe, expect, it } from "vitest"
import { colors } from "../src/constants"
import { highlightWords } from "../src/highlight-words"

function markedSpans(): HTMLElement[] {
  return Array.from(document.querySelectorAll<HTMLElement>("span[data-word-highlighted]"))
}

describe("highlightWords", () => {
  beforeEach(() => {
    document.body.innerHTML = ""
  })

  it("wraps a match in a colored span and keeps the text around it", () => {
    document.body.innerHTML = "<div id=root><p>We use Java every day.</p></div>"
    highlightWords(document.getElementById("root")!, ["Java"])
    const spans = markedSpans()
    expect(spans).toHaveLength(1)
    expect(spans[0].textContent).toBe("Java")
    expect(spans[0].style.color).toBe(colors.highlight)
    expect(document.querySelector("p")!.textContent).toBe("We use Java every day.")
  })

  it("matches every occurrence, case-insensitive", () => {
    document.body.innerHTML = "<div id=root><p>java and JAVA and Java</p></div>"
    highlightWords(document.getElementById("root")!, ["Java"])
    expect(markedSpans().map((span) => span.textContent)).toEqual(["java", "JAVA", "Java"])
  })

  it("matches whole words only", () => {
    document.body.innerHTML = "<div id=root><p>JavaScript andJAVA Java</p></div>"
    highlightWords(document.getElementById("root")!, ["Java"])
    expect(markedSpans()).toHaveLength(1)
  })

  it("matches words with special characters like .net and C++", () => {
    document.body.innerHTML = "<div id=root><p>.net, C++ and (Rust)</p></div>"
    highlightWords(document.getElementById("root")!, [".net", "C++", "Rust"])
    expect(markedSpans().map((span) => span.textContent)).toEqual([".net", "C++", "Rust"])
  })

  it("does not treat . as a wildcard", () => {
    document.body.innerHTML = "<div id=root><p>xnet</p></div>"
    highlightWords(document.getElementById("root")!, [".net"])
    expect(markedSpans()).toHaveLength(0)
  })

  it("skips buttons and links", () => {
    document.body.innerHTML = "<div id=root><button>Java</button><a href=#>Java</a><p>Java</p></div>"
    highlightWords(document.getElementById("root")!, ["Java"])
    const spans = markedSpans()
    expect(spans).toHaveLength(1)
    expect(spans[0].parentElement!.tagName).toBe("P")
  })

  it("adds no new spans when called again", () => {
    document.body.innerHTML = "<div id=root><p>Java and Rust</p></div>"
    const root = document.getElementById("root")!
    highlightWords(root, ["Java", "Rust"])
    const html = root.innerHTML
    highlightWords(root, ["Java", "Rust"])
    expect(root.innerHTML).toBe(html)
  })

  it("only touches text inside the given root", () => {
    document.body.innerHTML = "<div id=root><p>Java</p></div><p>Java outside</p>"
    highlightWords(document.getElementById("root")!, ["Java"])
    expect(markedSpans()).toHaveLength(1)
  })

  it("does nothing with an empty or blank word list", () => {
    document.body.innerHTML = "<div id=root><p>Java</p></div>"
    const root = document.getElementById("root")!
    highlightWords(root, [])
    highlightWords(root, ["  "])
    expect(root.innerHTML).toBe("<p>Java</p>")
  })

  it("trims words before matching", () => {
    document.body.innerHTML = "<div id=root><p>Java</p></div>"
    highlightWords(document.getElementById("root")!, [" Java "])
    expect(markedSpans()).toHaveLength(1)
  })
})
