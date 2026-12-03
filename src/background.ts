// Chrome opens the side panel on a toolbar icon click only after this behavior
// is set at runtime. The manifest key alone makes the panel available, and the
// setting survives browser restarts once it is stored.
chrome.runtime.onInstalled.addListener(() => {
  chrome.sidePanel.setPanelBehavior({ openPanelOnActionClick: true }).catch((error) => {
    console.error("Could not open the side panel on icon click", error)
  })
})
