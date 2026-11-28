// Content script for LinkedIn. On job pages, finds the "more" button
// of the job description (a button with a span ending in "more") and
// clicks it, so the full description is shown without a manual click.

export function expandJobDescription(root: ParentNode = document): void {
  for (const button of root.querySelectorAll("button")) {
    if (button.dataset.expandClicked) continue
    const hasMore = Array.from(button.querySelectorAll("span")).some((span) =>
      /more$/i.test(span.textContent?.trim() ?? ""),
    )
    if (hasMore) {
      // Flag before clicking: the click changes the DOM and re-triggers the observer.
      button.dataset.expandClicked = "true"
      button.click()
    }
  }
}

function expandOnJobPages(): void {
  if (location.pathname.startsWith("/jobs/")) expandJobDescription()
}

expandOnJobPages()

// LinkedIn swaps content without page reloads, so watch for new nodes and text changes.
new MutationObserver(expandOnJobPages).observe(document.body, { childList: true, subtree: true, characterData: true })
