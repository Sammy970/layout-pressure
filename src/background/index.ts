// ─── Open side panel on toolbar click ────────────────────────────────────────

chrome.action.onClicked.addListener((tab) => {
  if (tab.id == null) return;
  chrome.sidePanel.open({ tabId: tab.id }).catch((err) => {
    console.error("[Layout Pressure] Failed to open side panel:", err);
  });
});

// ─── Set side panel behavior: open per-tab ────────────────────────────────────

chrome.sidePanel
  .setPanelBehavior({ openPanelOnActionClick: true })
  .catch(() => {
    // setPanelBehavior may not be available in all Chrome versions
  });
