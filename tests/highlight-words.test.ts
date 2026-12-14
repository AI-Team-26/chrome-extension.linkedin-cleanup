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
    highlightWords(document.getElementById("root")!, ["Java"], colors.goodWord)
    const spans = markedSpans()
    expect(spans).toHaveLength(1)
    expect(spans[0].textContent).toBe("Java")
    expect(spans[0].style.color).toBe(colors.goodWord)
    expect(document.querySelector("p")!.textContent).toBe("We use Java every day.")
  })

  it("matches every occurrence, case-insensitive", () => {
    document.body.innerHTML = "<div id=root><p>java and JAVA and Java</p></div>"
    highlightWords(document.getElementById("root")!, ["Java"], colors.goodWord)
    expect(markedSpans().map((span) => span.textContent)).toEqual(["java", "JAVA", "Java"])
  })

  it("matches only the typed case when case-sensitive", () => {
    document.body.innerHTML = "<div id=root><p>java and JAVA and Java</p></div>"
    highlightWords(document.getElementById("root")!, ["Java"], colors.goodWord, true)
    expect(markedSpans().map((span) => span.textContent)).toEqual(["Java"])
  })

  it("matches whole words only", () => {
    document.body.innerHTML = "<div id=root><p>JavaScript andJAVA Java</p></div>"
    highlightWords(document.getElementById("root")!, ["Java"], colors.goodWord)
    expect(markedSpans()).toHaveLength(1)
  })

  it("matches words with special characters like .net and C++", () => {
    document.body.innerHTML = "<div id=root><p>.net, C++ and (Rust)</p></div>"
    highlightWords(document.getElementById("root")!, [".net", "C++", "Rust"], colors.goodWord)
    expect(markedSpans().map((span) => span.textContent)).toEqual([".net", "C++", "Rust"])
  })

  it("does not treat . as a wildcard", () => {
    document.body.innerHTML = "<div id=root><p>xnet</p></div>"
    highlightWords(document.getElementById("root")!, [".net"], colors.goodWord)
    expect(markedSpans()).toHaveLength(0)
  })

  it("skips buttons and links", () => {
    document.body.innerHTML = "<div id=root><button>Java</button><a href=#>Java</a><p>Java</p></div>"
    highlightWords(document.getElementById("root")!, ["Java"], colors.goodWord)
    const spans = markedSpans()
    expect(spans).toHaveLength(1)
    expect(spans[0].parentElement!.tagName).toBe("P")
  })

  it("adds no new spans when called again", () => {
    document.body.innerHTML = "<div id=root><p>Java and Rust</p></div>"
    const root = document.getElementById("root")!
    highlightWords(root, ["Java", "Rust"], colors.goodWord)
    const html = root.innerHTML
    highlightWords(root, ["Java", "Rust"], colors.goodWord)
    expect(root.innerHTML).toBe(html)
  })

  it("only touches text inside the given root", () => {
    document.body.innerHTML = "<div id=root><p>Java</p></div><p>Java outside</p>"
    highlightWords(document.getElementById("root")!, ["Java"], colors.goodWord)
    expect(markedSpans()).toHaveLength(1)
  })

  it("does nothing with an empty or blank word list", () => {
    document.body.innerHTML = "<div id=root><p>Java</p></div>"
    const root = document.getElementById("root")!
    highlightWords(root, [], colors.goodWord)
    highlightWords(root, ["  "], colors.goodWord)
    expect(root.innerHTML).toBe("<p>Java</p>")
  })

  it("trims words before matching", () => {
    document.body.innerHTML = "<div id=root><p>Java</p></div>"
    highlightWords(document.getElementById("root")!, [" Java "], colors.goodWord)
    expect(markedSpans()).toHaveLength(1)
  })

  it("marks each list in its own color, red winning for a word in both lists", () => {
    document.body.innerHTML = "<div id=root><p>Java and Oracle</p></div>"
    const root = document.getElementById("root")!
    // The content script marks bad words first, then good ones.
    highlightWords(root, ["Oracle"], colors.badWord)
    highlightWords(root, ["Java", "Oracle"], colors.goodWord)
    const spans = markedSpans()
    expect(Object.fromEntries(spans.map((span) => [span.textContent, span.style.color]))).toEqual({
      Java: colors.goodWord,
      Oracle: colors.badWord,
    })
  })
})
