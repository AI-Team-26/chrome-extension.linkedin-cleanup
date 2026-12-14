// Highlights user-chosen words (like Java, .net, Rust) inside a given element,
// in the given color. By default every case of a word matches; with
// caseSensitive on, only the exact typed case matches. It walks only text
// nodes and wraps each whole-word match in a colored span.
// Buttons, links and spans already marked are skipped, so the page observer
// does not react to its own changes.

function escapeRegExp(word: string): string {
  return word.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")
}

export function highlightWords(root: ParentNode, words: string[], color: string, caseSensitive = false): void {
  const pattern = words
    .map((word) => word.trim())
    .filter(Boolean)
    .map(escapeRegExp)
    .join("|")
  if (!pattern) return
  // Whole words only. Lookarounds instead of \b so words
  // with symbol edges like ".net" and "C++" still match.
  const regex = new RegExp(`(?<!\\w)(${pattern})(?!\\w)`, caseSensitive ? "g" : "gi")
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
    acceptNode(node) {
      const parent = node.parentElement
      if (!parent || parent.closest("button, a, [data-word-highlighted]")) return NodeFilter.FILTER_REJECT
      return NodeFilter.FILTER_ACCEPT
    },
  })
  // Collect first: replacing nodes while walking would disturb the walker.
  const nodes: Text[] = []
  while (walker.nextNode()) nodes.push(walker.currentNode as Text)
  for (const node of nodes) {
    const text = node.textContent ?? ""
    const matches = Array.from(text.matchAll(regex))
    if (matches.length === 0) continue
    const fragment = document.createDocumentFragment()
    let last = 0
    for (const match of matches) {
      fragment.append(text.slice(last, match.index))
      const span = document.createElement("span")
      span.dataset.wordHighlighted = "true"
      span.style.color = color
      span.style.fontWeight = "bolder"
      span.textContent = match[0]
      fragment.append(span)
      last = match.index + match[0].length
    }
    fragment.append(text.slice(last))
    node.replaceWith(fragment)
  }
}

// Removes the marked spans so a changed word list can be applied fresh.
export function unhighlightWords(root: ParentNode): void {
  for (const span of Array.from(root.querySelectorAll("span[data-word-highlighted]"))) {
    const parent = span.parentNode
    span.replaceWith(span.textContent ?? "")
    // Merge the split text nodes so whole words match again.
    parent?.normalize()
  }
}
